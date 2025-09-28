import React from 'react'
import { useReadContract } from 'wagmi'
import { altheiaIssuerAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { safeStringify } from '../../utils/formatters'

export const ContractConnectionTest: React.FC = () => {
  console.log('🧪 Contract Connection Test - Starting')
  console.log('Contract Address:', contractAddresses.ALTHEIA_ISSUER)

  // Test basic contract connection
  const { data: asset1, error: asset1Error, isLoading: asset1Loading } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAsset',
    args: [BigInt(1)],
    query: {
      enabled: !!contractAddresses.ALTHEIA_ISSUER,
    },
  })

  const { data: asset2, error: asset2Error, isLoading: asset2Loading } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAsset',
    args: [BigInt(2)],
    query: {
      enabled: !!contractAddresses.ALTHEIA_ISSUER,
    },
  })

  console.log('🧪 Contract Test Results:', {
    contractAddress: contractAddresses.ALTHEIA_ISSUER,
    asset1: { data: asset1, error: asset1Error, loading: asset1Loading },
    asset2: { data: asset2, error: asset2Error, loading: asset2Loading }
  })

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Contract Connection Test</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <strong>Contract Address:</strong> {contractAddresses.ALTHEIA_ISSUER}
          </div>
          
          <div>
            <strong>Asset 1:</strong>
            <div className="ml-4">
              <div>Loading: {asset1Loading ? 'Yes' : 'No'}</div>
              <div>Error: {asset1Error ? asset1Error.message : 'None'}</div>
              <div>Data: {asset1 ? safeStringify(asset1, 2) : 'None'}</div>
            </div>
          </div>

          <div>
            <strong>Asset 2:</strong>
            <div className="ml-4">
              <div>Loading: {asset2Loading ? 'Yes' : 'No'}</div>
              <div>Error: {asset2Error ? asset2Error.message : 'None'}</div>
              <div>Data: {asset2 ? safeStringify(asset2, 2) : 'None'}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
