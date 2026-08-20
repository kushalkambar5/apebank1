"use client";

import React, { createContext, useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";

export interface Web3ContextType {
  account: string | null;
  chainId: number | null;
  balance: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

export const Web3Context = createContext<Web3ContextType>({
  account: null,
  chainId: null,
  balance: null,
  provider: null,
  signer: null,
  isConnecting: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
});

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const disconnect = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setBalance(null);
    setProvider(null);
    setSigner(null);
    setError(null);
  }, []);

  const connect = useCallback(async () => {
    const ethereum = typeof window !== "undefined" ? (window as any).ethereum : undefined;
    if (!ethereum) {
      setError("No Web3 provider found. Please install MetaMask.");
      throw new Error("No Web3 provider found. Please install MetaMask.");
    }

    setIsConnecting(true);
    setError(null);

    try {
      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts.length === 0) {
        throw new Error("No accounts found.");
      }

      const browserProvider = new ethers.BrowserProvider(ethereum);
      const browserSigner = await browserProvider.getSigner();
      const address = await browserSigner.getAddress();
      const network = await browserProvider.getNetwork();
      const currentChainId = Number(network.chainId);
      
      const balanceBigInt = await browserProvider.getBalance(address);
      const formattedBalance = ethers.formatEther(balanceBigInt);

      setAccount(address);
      setChainId(currentChainId);
      setBalance(formattedBalance);
      setProvider(browserProvider);
      setSigner(browserSigner);
    } catch (err: any) {
      console.error("Failed to connect wallet:", err);
      setError(err?.message || "Connection failed.");
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const handleAccountsChanged = useCallback(async (accounts: string[]) => {
    if (accounts.length === 0) {
      disconnect();
    } else {
      const ethereum = (window as any).ethereum;
      if (ethereum) {
        try {
          const browserProvider = new ethers.BrowserProvider(ethereum);
          const browserSigner = await browserProvider.getSigner();
          const address = await browserSigner.getAddress();
          const network = await browserProvider.getNetwork();
          const currentChainId = Number(network.chainId);
          const balanceBigInt = await browserProvider.getBalance(address);
          const formattedBalance = ethers.formatEther(balanceBigInt);

          setAccount(address);
          setChainId(currentChainId);
          setBalance(formattedBalance);
          setProvider(browserProvider);
          setSigner(browserSigner);
        } catch (err) {
          console.error("Error updating account:", err);
          disconnect();
        }
      }
    }
  }, [disconnect]);

  const handleChainChanged = useCallback(() => {
    window.location.reload();
  }, []);

  useEffect(() => {
    const ethereum = typeof window !== "undefined" ? (window as any).ethereum : undefined;
    if (ethereum) {
      ethereum
        .request({ method: "eth_accounts" })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            connect().catch(() => {});
          }
        })
        .catch((err: any) => {
          console.error("Error checking pre-authorized accounts:", err);
        });

      ethereum.on("accountsChanged", handleAccountsChanged);
      ethereum.on("chainChanged", handleChainChanged);

      return () => {
        if (ethereum.removeListener) {
          ethereum.removeListener("accountsChanged", handleAccountsChanged);
          ethereum.removeListener("chainChanged", handleChainChanged);
        } else if (ethereum.off) {
          ethereum.off("accountsChanged", handleAccountsChanged);
          ethereum.off("chainChanged", handleChainChanged);
        }
      };
    }
  }, [connect, handleAccountsChanged, handleChainChanged]);

  return (
    <Web3Context.Provider
      value={{
        account,
        chainId,
        balance,
        provider,
        signer,
        isConnecting,
        error,
        connect,
        disconnect,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}
