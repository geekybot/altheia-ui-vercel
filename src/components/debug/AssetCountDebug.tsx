import React from 'react'
import { useAssetCount } from '../../hooks/useAssetCount'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'

export const AssetCountDebug: React.FC = () => {
  const { totalAssets, verifiedAssets, loading, error, assets } = useAssetCount()

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Asset Count Debug</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div>Loading: {loading ? 'Yes' : 'No'}</div>
          <div>Total Assets: {totalAssets}</div>
          <div>Verified Assets: {verifiedAssets}</div>
          <div>Error: {error || 'None'}</div>
          <div>Assets Found: {assets.length}</div>
          {assets.map((asset, index) => (
            <div key={index} className="text-sm bg-gray-100 p-2 rounded">
              Asset {index + 1}: {JSON.stringify(asset, null, 2)}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
