import { createPublicClient, http } from 'viem'
import { avalancheFuji } from 'viem/chains'

// Test script to verify contract connection
const client = createPublicClient({
  chain: avalancheFuji,
  transport: http('https://api.avax-test.network/ext/bc/C/rpc')
})

const contractAddress = '0x4e53f7c5ff0cfe719c49e4bf531c60e3a4c2cf15'

async function testContract() {
  try {
    console.log('Testing contract at:', contractAddress)
    
    // Test if contract exists by checking bytecode
    const bytecode = await client.getBytecode({ address: contractAddress as `0x${string}` })
    console.log('Contract bytecode exists:', !!bytecode)
    
    // Test basic contract call
    const result = await client.readContract({
      address: contractAddress as `0x${string}`,
      abi: [
        {
          name: 'getAsset',
          type: 'function',
          stateMutability: 'view',
          inputs: [{ name: 'assetId', type: 'uint256' }],
          outputs: [
            { name: 'assetId', type: 'uint256' },
            { name: 'issuer', type: 'address' },
            { name: 'tokenAddress', type: 'address' },
            { name: 'assetType', type: 'string' },
            { name: 'jurisdiction', type: 'string' },
            { name: 'isVerified', type: 'bool' },
            { name: 'latestScoreId', type: 'uint256' }
          ]
        }
      ],
      functionName: 'getAsset',
      args: [1n]
    })
    
    console.log('Asset 1 result:', result)
    return result
    
  } catch (error) {
    console.error('Contract test failed:', error)
    throw error
  }
}

// Export for use in browser console
if (typeof window !== 'undefined') {
  (window as any).testContract = testContract
}

export { testContract }
