import { createConfig, http } from 'wagmi'
import { avalancheFuji } from 'wagmi/chains'
import { coinbaseWallet, metaMask, walletConnect } from 'wagmi/connectors'

// Avalanche Fuji Configuration
export const fujiChain = {
  ...avalancheFuji,
  rpcUrls: {
    default: {
      http: ['https://api.avax-test.network/ext/bc/C/rpc'],
    },
    public: {
      http: ['https://api.avax-test.network/ext/bc/C/rpc'],
    },
  },
}

// Wagmi Configuration
export const config = createConfig({
  chains: [fujiChain],
  connectors: [
    metaMask(),
    walletConnect({
      projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'default-project-id',
    }),
    coinbaseWallet({
      appName: 'Altheia Protocol',
      appLogoUrl: 'https://altheia.io/logo.png',
    }),
  ],
  transports: {
    [fujiChain.id]: http(),
  },
})

// Contract Addresses (Updated with new deployment)
export const contractAddresses = {
  ALTHEIA_TOKEN: '0x803af06f89394659aec110200e7afb8e716229cd',
  ALTHEIA_ISSUER: '0x4e53f7c5ff0cfe719c49e4bf531c60e3a4c2cf15',
  ALTHEIA_VALIDATOR: '0x8f3af42b92561b4395bed3c93088b99aa5210bd4',
  ALTHEIA_REGISTRY: '0x8dd27e6ba6cb60c46773fc83843d900a6066ce14',
  ALTHEIA_ORACLE: '0x7f3d72a496503890824555243f8678eacaafb1d7',
  ALTHEIA_AI_AGENT_MANAGER: '0xb87c856e72f0606dfc64aab7e54c02ae9f3fd986',
  ALTHEIA_AI_VALIDATION_MANAGER: '0xbdca4ab26c5071280cf1375a007f6a0151b0d5be',
  ALTHEIA_ORACLE_BRIDGE_MODULAR: '0x538a20f620b181fcfb79ee557989d045c1ff6f78',
  ALTHEIA_AUTOMATION_REGISTRY: '0x0828d78249332203a9c765ea5f013e1509fae8e8',
} as const

// Chainlink Contract Addresses on Fuji
export const chainlinkAddresses = {
  FUNCTIONS_ROUTER: '0xA9d587a00A31A52Ed70D6026794a8FC5E2F5dCb0',
  LINK_TOKEN: '0x0b9d5D9136855f6FEc3c0993feE6E9CE8a297846',
  AVAX_USD_FEED: '0x5498BB568C2C80fC777B0d4a33C1CA0b20Eaa3c0',
  BTC_USD_FEED: '0x31CF013A08c6Ac228C94551d535d5BAfE19c602a',
  ETH_USD_FEED: '0x86d67c3D38D2bCeE722E601025C25a575021c6EA',
  LINK_USD_FEED: '0x34C4c526902d88a3Aa98DB8a9b802603EB1E3470',
  VRF_COORDINATOR: '0x2eD832Ba664535e5886b75D64C46EB9a228C2610',
} as const

// Chainlink Configuration
export const chainlinkConfig = {
  DON_ID: 'fun-avalanche-fuji-1',
  VRF_KEY_HASH: '0x354d2f95da55398f44b7cff77da56283d9c6c829a4bdf1bbcaf2ad6a4d081f61',
  SUBSCRIPTION_ID: import.meta.env.VITE_CHAINLINK_SUBSCRIPTION_ID || '',
} as const

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}
