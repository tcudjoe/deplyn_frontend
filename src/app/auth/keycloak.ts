import Keycloak from 'keycloak-js';

export let keycloak: Keycloak | undefined;

export async function initialiseKeycloak() {
  const response = await fetch('/config.json');

  if (!response.ok) {
    throw new Error('Could not load frontend configuration.');
  }

  const config = await response.json();

  const client = new Keycloak({
    url: config.keycloakUrl,
    realm: config.realm,
    clientId: config.clientId,
  });

  await client.init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    redirectUri: `${window.location.origin}/auth/callback`,
  });

  keycloak = client;
}
