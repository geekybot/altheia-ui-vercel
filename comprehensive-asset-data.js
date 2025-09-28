#!/usr/bin/env node

import { ethers } from 'ethers';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Change to agents directory to use their contract service
process.chdir(join(__dirname, '..', 'agents'));

import { contractService } from '../agents/src/services/contractService.js';

/**
 * Comprehensive Asset Data Retriever
 * 
 * This script retrieves all available data for assets from the smart contracts:
 * - Asset basic information
 * - Individual validator scores 
 * - Aggregated scores
 * - Validator details
 * - IPFS metadata
 * - Timestamps and transaction history
 */

class AssetDataRetriever {
  constructor() {
    this.provider = null;
    this.contracts = null;
  }

  async initialize() {
    console.log('🔍 Initializing Comprehensive Asset Data Retriever...\n');

    // Initialize provider
    this.provider = new ethers.JsonRpcProvider('https://api.avax-test.network/ext/bc/C/rpc');
    console.log('✅ Connected to Avalanche Fuji testnet');

    // Initialize contract service
    contractService.initializeLogger();
    const addresses = contractService.getAllContractAddresses();
    const abis = contractService.getAllContractABIs();

    // Initialize contracts
    this.contracts = {
      issuer: new ethers.Contract(addresses.AltheiaIssuer, abis.AltheiaIssuer, this.provider),
      validator: new ethers.Contract(addresses.AltheiaValidator, abis.AltheiaValidator, this.provider),
      registry: new ethers.Contract(addresses.AltheiaScoreRegistry, abis.AltheiaScoreRegistry, this.provider),
      token: new ethers.Contract(addresses.AltheiaToken, abis.AltheiaToken, this.provider)
    };

    console.log('✅ Contracts loaded');
    console.log(`   Issuer: ${addresses.AltheiaIssuer}`);
    console.log(`   Validator: ${addresses.AltheiaValidator}`);
    console.log(`   Registry: ${addresses.AltheiaScoreRegistry}`);
    console.log(`   Token: ${addresses.AltheiaToken}\n`);
  }

  async getAssetBasicInfo(assetId) {
    try {
      const asset = await this.contracts.issuer.getAsset(assetId);
      return {
        assetId: Number(asset.assetId),
        issuer: asset.issuer,
        tokenAddress: asset.tokenAddress,
        assetType: asset.assetType,
        jurisdiction: asset.jurisdiction,
        ipfsMetadataHash: asset.ipfsMetadataHash,
        timestamp: new Date(Number(asset.timestamp) * 1000),
        isVerified: asset.isVerified,
        latestScoreId: Number(asset.latestScoreId)
      };
    } catch (error) {
      console.error(`❌ Error getting asset ${assetId}:`, error.message);
      return null;
    }
  }

  async getIssuerInfo(issuerAddress) {
    try {
      const issuer = await this.contracts.issuer.getIssuer(issuerAddress);
      return {
        walletAddress: issuer.walletAddress,
        companyName: issuer.companyName,
        jurisdiction: issuer.jurisdiction,
        website: issuer.website,
        isVerified: issuer.isVerified,
        registrationTime: new Date(Number(issuer.registrationTime) * 1000),
        submittedAssets: issuer.submittedAssets.map(id => Number(id))
      };
    } catch (error) {
      console.warn(`⚠️ Could not get issuer info for ${issuerAddress}`);
      return { walletAddress: issuerAddress, companyName: 'Unknown' };
    }
  }

  async getTokenInfo(tokenAddress) {
    try {
      // Try to get basic ERC20 info
      const tokenContract = new ethers.Contract(tokenAddress, [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
        'function totalSupply() view returns (uint256)',
        'function balanceOf(address) view returns (uint256)'
      ], this.provider);

      const [name, symbol, decimals, totalSupply] = await Promise.all([
        tokenContract.name().catch(() => 'Unknown'),
        tokenContract.symbol().catch(() => 'UNK'),
        tokenContract.decimals().catch(() => 18),
        tokenContract.totalSupply().catch(() => 0n)
      ]);

      return {
        address: tokenAddress,
        name,
        symbol,
        decimals: Number(decimals),
        totalSupply: ethers.formatUnits(totalSupply, decimals)
      };
    } catch (error) {
      return {
        address: tokenAddress,
        name: 'Unknown Token',
        symbol: 'UNK',
        decimals: 18,
        totalSupply: '0'
      };
    }
  }

  async getAssetScores(assetId) {
    try {
      // Get score IDs for this asset
      const scoreIds = await this.contracts.validator.getScoresByAsset(assetId);
      
      const scores = [];
      for (const scoreId of scoreIds) {
        try {
          const score = await this.contracts.validator.getScore(scoreId);
          const validatorInfo = await this.getValidatorInfo(score.validator);
          
          scores.push({
            scoreId: Number(score.scoreId),
            assetId: Number(score.assetId),
            validator: score.validator,
            validatorInfo,
            riskScore: Number(score.riskScore),
            yieldScore: Number(score.yieldScore),
            justificationHash: score.justificationHash,
            timestamp: new Date(Number(score.timestamp) * 1000)
          });
        } catch (error) {
          console.warn(`⚠️ Could not get score ${scoreId}: ${error.message}`);
        }
      }
      
      return scores.sort((a, b) => a.timestamp - b.timestamp);
    } catch (error) {
      console.error(`❌ Error getting scores for asset ${assetId}:`, error.message);
      return [];
    }
  }

  async getValidatorInfo(validatorAddress) {
    try {
      const validator = await this.contracts.validator.getValidator(validatorAddress);
      return {
        address: validatorAddress,
        jurisdiction: validator.jurisdiction,
        stakeAmount: ethers.formatEther(validator.stakeAmount),
        isActive: validator.isActive,
        validatorType: validator.validatorType === 0 ? 'HUMAN' : 'AI_AGENT',
        agentSpecialty: validator.agentSpecialty || 'Unknown'
      };
    } catch (error) {
      return {
        address: validatorAddress,
        jurisdiction: 'Unknown',
        stakeAmount: '0',
        isActive: false,
        validatorType: 'Unknown',
        agentSpecialty: 'Unknown'
      };
    }
  }

  async getAggregatedScore(assetId) {
    try {
      const aggregated = await this.contracts.registry.getLatestAggregatedScore(assetId);
      if (Number(aggregated.scoreId) === 0) {
        return null;
      }
      
      return {
        scoreId: Number(aggregated.scoreId),
        assetId: Number(aggregated.assetId),
        riskScore: Number(aggregated.riskScore),
        yieldScore: Number(aggregated.yieldScore),
        confidenceScore: Number(aggregated.confidenceScore),
        scoreCount: Number(aggregated.scoreCount),
        timestamp: new Date(Number(aggregated.timestamp) * 1000)
      };
    } catch (error) {
      return null;
    }
  }

  async getAggregationHistory(assetId) {
    try {
      const scoreIds = await this.contracts.registry.getAggregatedScoreHistory(assetId);
      const history = [];
      
      for (const scoreId of scoreIds) {
        try {
          const score = await this.contracts.registry.getAggregatedScore(scoreId);
          history.push({
            scoreId: Number(score.scoreId),
            assetId: Number(score.assetId),
            riskScore: Number(score.riskScore),
            yieldScore: Number(score.yieldScore),
            confidenceScore: Number(score.confidenceScore),
            scoreCount: Number(score.scoreCount),
            timestamp: new Date(Number(score.timestamp) * 1000)
          });
        } catch (error) {
          console.warn(`⚠️ Could not get aggregated score ${scoreId}`);
        }
      }
      
      return history.sort((a, b) => a.timestamp - b.timestamp);
    } catch (error) {
      return [];
    }
  }

  async fetchIPFSMetadata(ipfsHash) {
    const gateways = [
      'https://gateway.pinata.cloud/ipfs/',
      'https://ipfs.io/ipfs/',
      'https://cloudflare-ipfs.com/ipfs/',
      'https://gateway.ipfs.io/ipfs/'
    ];

    for (const gateway of gateways) {
      try {
        const response = await fetch(`${gateway}${ipfsHash}`, { 
          timeout: 5000,
          headers: { 'Accept': 'application/json' }
        });
        
        if (response.ok) {
          const metadata = await response.json();
          return { success: true, data: metadata, gateway };
        }
      } catch (error) {
        continue;
      }
    }
    
    return { success: false, error: 'Could not fetch from any IPFS gateway' };
  }

  async checkAggregationStatus(assetId) {
    try {
      const isReady = await this.contracts.registry.isReadyForAggregation(assetId);
      const minScores = await this.contracts.registry.MINIMUM_SCORES_FOR_AGGREGATION();
      return {
        isReady,
        minimumScoresRequired: Number(minScores)
      };
    } catch (error) {
      return {
        isReady: false,
        minimumScoresRequired: 3 // fallback
      };
    }
  }

  displayAssetData(assetId, data) {
    console.log(`\n🏢 ASSET ${assetId} - COMPREHENSIVE DATA`);
    console.log('═'.repeat(100));
    
    if (!data.basicInfo) {
      console.log('❌ Asset not found');
      return;
    }

    // Basic Asset Information
    console.log('📊 BASIC INFORMATION:');
    console.log(`   Asset ID: ${data.basicInfo.assetId}`);
    console.log(`   Type: ${data.basicInfo.assetType}`);
    console.log(`   Jurisdiction: ${data.basicInfo.jurisdiction}`);
    console.log(`   Verified: ${data.basicInfo.isVerified ? '✅' : '❌'}`);
    console.log(`   Submitted: ${data.basicInfo.timestamp.toISOString()}`);
    console.log(`   Latest Score ID: ${data.basicInfo.latestScoreId}`);

    // Issuer Information
    console.log('\n🏭 ISSUER INFORMATION:');
    console.log(`   Company: ${data.issuerInfo.companyName}`);
    console.log(`   Address: ${data.issuerInfo.walletAddress}`);
    console.log(`   Jurisdiction: ${data.issuerInfo.jurisdiction}`);
    console.log(`   Website: ${data.issuerInfo.website || 'N/A'}`);
    console.log(`   Verified: ${data.issuerInfo.isVerified ? '✅' : '❌'}`);
    console.log(`   Registered: ${data.issuerInfo.registrationTime?.toISOString() || 'Unknown'}`);
    console.log(`   Total Assets: ${data.issuerInfo.submittedAssets?.length || 0}`);

    // Token Information
    console.log('\n🪙 TOKEN INFORMATION:');
    console.log(`   Address: ${data.tokenInfo.address}`);
    console.log(`   Name: ${data.tokenInfo.name}`);
    console.log(`   Symbol: ${data.tokenInfo.symbol}`);
    console.log(`   Decimals: ${data.tokenInfo.decimals}`);
    console.log(`   Total Supply: ${data.tokenInfo.totalSupply}`);

    // IPFS Metadata
    console.log('\n📄 IPFS METADATA:');
    console.log(`   Hash: ${data.basicInfo.ipfsMetadataHash}`);
    if (data.ipfsMetadata && data.ipfsMetadata.success) {
      console.log(`   ✅ Retrieved from: ${data.ipfsMetadata.gateway}`);
      const metadata = data.ipfsMetadata.data;
      if (metadata.name) console.log(`   Name: ${metadata.name}`);
      if (metadata.description) console.log(`   Description: ${metadata.description}`);
      if (metadata.sector) console.log(`   Sector: ${metadata.sector}`);
      if (metadata.marketCap) console.log(`   Market Cap: $${metadata.marketCap?.toLocaleString()}`);
    } else {
      console.log(`   ❌ Could not retrieve metadata`);
    }

    // Individual Scores
    console.log('\n📈 INDIVIDUAL VALIDATOR SCORES:');
    if (data.scores.length === 0) {
      console.log('   ❌ No scores found');
    } else {
      data.scores.forEach((score, index) => {
        console.log(`   ${index + 1}. Score ID: ${score.scoreId}`);
        console.log(`      Validator: ${score.validatorInfo.agentSpecialty} (${score.validatorInfo.validatorType})`);
        console.log(`      Address: ${score.validator}`);
        console.log(`      Risk Score: ${score.riskScore}/100`);
        console.log(`      Yield Score: ${score.yieldScore}/100`);
        console.log(`      Active: ${score.validatorInfo.isActive ? '✅' : '❌'}`);
        console.log(`      Stake: ${score.validatorInfo.stakeAmount} ALT`);
        console.log(`      Submitted: ${score.timestamp.toISOString()}`);
        console.log(`      Justification: ${score.justificationHash.slice(0, 20)}...`);
        console.log('');
      });
    }

    // Aggregated Score
    console.log('⚖️ AGGREGATED SCORE:');
    if (data.aggregatedScore) {
      console.log(`   ✅ Available (Score ID: ${data.aggregatedScore.scoreId})`);
      console.log(`   Risk Score: ${data.aggregatedScore.riskScore}/100`);
      console.log(`   Yield Score: ${data.aggregatedScore.yieldScore}/100`);
      console.log(`   Confidence: ${data.aggregatedScore.confidenceScore}/10000`);
      console.log(`   Based on: ${data.aggregatedScore.scoreCount} validators`);
      console.log(`   Generated: ${data.aggregatedScore.timestamp.toISOString()}`);
    } else {
      console.log(`   ❌ No aggregated score available`);
      console.log(`   Scores needed: ${data.aggregationStatus.minimumScoresRequired}`);
      console.log(`   Scores available: ${data.scores.length}`);
      console.log(`   Ready for aggregation: ${data.aggregationStatus.isReady ? '✅' : '❌'}`);
    }

    // Aggregation History
    if (data.aggregationHistory.length > 0) {
      console.log('\n📚 AGGREGATION HISTORY:');
      data.aggregationHistory.forEach((entry, index) => {
        console.log(`   ${index + 1}. Score ID: ${entry.scoreId} (${entry.timestamp.toISOString()})`);
        console.log(`      Risk: ${entry.riskScore}, Yield: ${entry.yieldScore}, Confidence: ${entry.confidenceScore}`);
      });
    }

    console.log('\n' + '═'.repeat(100));
  }

  async retrieveAssetData(assetId) {
    console.log(`🔄 Retrieving comprehensive data for Asset ${assetId}...`);
    
    const data = {};
    
    // Get basic asset info
    data.basicInfo = await this.getAssetBasicInfo(assetId);
    if (!data.basicInfo) return data;
    
    // Get related data
    const [
      issuerInfo,
      tokenInfo,
      scores,
      aggregatedScore,
      aggregationHistory,
      aggregationStatus,
      ipfsMetadata
    ] = await Promise.all([
      this.getIssuerInfo(data.basicInfo.issuer),
      this.getTokenInfo(data.basicInfo.tokenAddress),
      this.getAssetScores(assetId),
      this.getAggregatedScore(assetId),
      this.getAggregationHistory(assetId),
      this.checkAggregationStatus(assetId),
      this.fetchIPFSMetadata(data.basicInfo.ipfsMetadataHash)
    ]);
    
    data.issuerInfo = issuerInfo;
    data.tokenInfo = tokenInfo;
    data.scores = scores;
    data.aggregatedScore = aggregatedScore;
    data.aggregationHistory = aggregationHistory;
    data.aggregationStatus = aggregationStatus;
    data.ipfsMetadata = ipfsMetadata;
    
    return data;
  }

  async run() {
    try {
      await this.initialize();
      
      console.log('🔍 COMPREHENSIVE ASSET DATA RETRIEVAL');
      console.log('═'.repeat(100));
      
      // Retrieve data for assets 1 and 2
      for (const assetId of [1, 2]) {
        const data = await this.retrieveAssetData(assetId);
        this.displayAssetData(assetId, data);
      }
      
      console.log('\n🎉 Comprehensive asset data retrieval completed!');
      
    } catch (error) {
      console.error('❌ Error during asset data retrieval:', error);
    }
  }
}

// Run the retriever
const retriever = new AssetDataRetriever();
retriever.run().catch(console.error);
