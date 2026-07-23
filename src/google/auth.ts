import { GoogleAuth } from "google-auth-library";
import { readFile } from "node:fs/promises";
import { appConfig } from "../config.js";

const SCOPES = [
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
];

export async function getGoogleAuth(): Promise<GoogleAuth> {
  const { credentialsPath, credentialsJson } = appConfig.google;

  if (credentialsJson) {
    const credentials = JSON.parse(
      credentialsJson.replace(/\\n/g, "\n"),
    ) as object;
    return new GoogleAuth({ credentials, scopes: SCOPES });
  }

  if (credentialsPath) {
    const raw = await readFile(credentialsPath, "utf8");
    const credentials = JSON.parse(raw) as object;
    return new GoogleAuth({ credentials, scopes: SCOPES });
  }

  throw new Error(
    "Google credentials missing. Set GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_SERVICE_ACCOUNT_JSON. See docs/google-setup.md",
  );
}
