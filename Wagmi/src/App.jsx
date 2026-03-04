import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { http, createConfig, useConnect, WagmiProvider } from 'wagmi'
import {  mainnet } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'


const queryClient = new QueryClient()


const config = createConfig({
  chains: [mainnet],
  connectors: [
    injected(),
  ],
  transports: {
    [mainnet.id]: http(),
  },
})


function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}> 
        <WalletOptions/>
      </QueryClientProvider> 
    </WagmiProvider>
  )
}

export function WalletOptions() {
  const { connectors, connect } = useConnect ()

  return connectors.map((connector) => (
    <button key={connector.uid} onClick={() => connect({ connector })}>
      {connector.name}
    </button>
  ))
}

export default App
