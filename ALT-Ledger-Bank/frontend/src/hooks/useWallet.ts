"use client";

import { useContext } from "react";
import { Web3Context, Web3ContextType } from "../providers/Web3Provider";

export function useWallet(): Web3ContextType {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error("useWallet must be used within a Web3Provider");
  }
  return context;
}
