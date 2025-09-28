/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CHAIN_ID: string
  readonly VITE_NETWORK_NAME: string
  readonly VITE_WALLETCONNECT_PROJECT_ID: string
  readonly VITE_ALTHEIA_TOKEN_ADDRESS: string
  readonly VITE_ALTHEIA_ISSUER_ADDRESS: string
  readonly VITE_ALTHEIA_VALIDATOR_ADDRESS: string
  readonly VITE_ALTHEIA_REGISTRY_ADDRESS: string
  readonly VITE_ALTHEIA_ORACLE_ADDRESS: string
  readonly VITE_CHAINLINK_FUNCTIONS_ROUTER: string
  readonly VITE_CHAINLINK_DON_ID: string
  readonly VITE_CHAINLINK_SUBSCRIPTION_ID: string
  readonly VITE_CHAINLINK_AVAX_USD_FEED: string
  readonly VITE_CHAINLINK_BTC_USD_FEED: string
  readonly VITE_CHAINLINK_ETH_USD_FEED: string
  readonly VITE_IPFS_GATEWAY: string
  readonly VITE_PINATA_API_KEY: string
  readonly VITE_PINATA_SECRET_KEY: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_ENABLE_MOCK_DATA: string
  readonly VITE_DEBUG_MODE: string
  readonly VITE_SHOW_TEST_CONTROLS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// SVG imports
declare module '*.svg' {
  const src: string;
  export default src;
}
