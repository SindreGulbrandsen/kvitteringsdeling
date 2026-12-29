#!/usr/bin/env bash
# Engangsoppsett for automatisk publisering fra main. Kjør i Cloud Shell: bash oppsett.sh
# Lager en egen konto som bare kan publisere siden og databasereglene, og lar bare main i dette repoet bruke den.
# Kan kjøres flere ganger. Lager ingen nøkler.
set -euo pipefail
P=kvitteringsdeling NR=605439414652 REPO=1515453582 # REPO er repoets faste nummer hos GitHub
KONTO=publiser@$P.iam.gserviceaccount.com
g() { gcloud "$@" --project="$P" --quiet; }
# nye kontoer kan bruke litt tid på å bli synlige
prov() { local i; for i in 1 2 3 4 5 6; do "$@" >/dev/null 2>/tmp/oppsett-feil && return; sleep 5; done; cat /tmp/oppsett-feil >&2; return 1; }

echo '1/4 Slår på tjenestene'
g services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com firebaserules.googleapis.com
echo '2/4 Lager kontoen'
g iam service-accounts describe "$KONTO" >/dev/null 2>&1 || g iam service-accounts create publiser --display-name='Publisering fra GitHub'
for rolle in firebasehosting.admin firebaserules.admin serviceusage.serviceUsageConsumer; do
  prov g projects add-iam-policy-binding "$P" --member="serviceAccount:$KONTO" --role="roles/$rolle" --condition=None
done
echo '3/4 Kobler til GitHub'
g iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || g iam workload-identity-pools create github --location=global --display-name=GitHub
prov g iam workload-identity-pools describe github --location=global
VALG=(--location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id'
  --attribute-condition="assertion.repository_id=='$REPO' && assertion.ref=='refs/heads/main'")
if g iam workload-identity-pools providers describe kvitteringsdeling --location=global --workload-identity-pool=github >/dev/null 2>&1
then g iam workload-identity-pools providers update-oidc kvitteringsdeling "${VALG[@]}"
else g iam workload-identity-pools providers create-oidc kvitteringsdeling "${VALG[@]}"; fi
prov g iam service-accounts add-iam-policy-binding "$KONTO" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NR/locations/global/workloadIdentityPools/github/attribute.repository_id/$REPO"
echo '4/4 Publiserer'
node "$(dirname "$0")/publiser.mjs"
echo 'FERDIG. Si fra til Claude, så slås automatikken på.'
