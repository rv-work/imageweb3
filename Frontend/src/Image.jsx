import * as React from "react";
import { useState } from "react";
import {
  useWaitForTransactionReceipt,
  useWriteContract,
  useReadContract,
} from "wagmi";
import { ABI as abi } from "./abi";

export function Image() {
  const [file, setFile] = useState(null);
  const [ipfsHash, setIpfsHash] = useState("");
  const [showImage, setShowImage] = useState(false);

  const contractAddress = "0x4D2be8068566564Da2E60D266B553038a0998cF2";

  const { data: hash, error, isPending, writeContract } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });


  
    

  const { data: currentImageHash, refetch } = useReadContract({
    address: contractAddress,
    abi,
    functionName: "getImage", 
  });

  const pinataJwtToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJkZWY1MWZmYi05YWFmLTQ2MDMtYTJmZS0wYjY0NWE4MzM1ZTciLCJlbWFpbCI6InJ1dmlzaHVzaHVrbGExQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaW5fcG9saWN5Ijp7InJlZ2lvbnMiOlt7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6IkZSQTEifSx7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6Ik5ZQzEifV0sInZlcnNpb24iOjF9LCJtZmFfZW5hYmxlZCI6ZmFsc2UsInN0YXR1cyI6IkFDVElWRSJ9LCJhdXRoZW50aWNhdGlvblR5cGUiOiJzY29wZWRLZXkiLCJzY29wZWRLZXlLZXkiOiIwYzlhN2ExMzcxOGZiN2U3MGJiYyIsInNjb3BlZEtleVNlY3JldCI6ImJhN2Y5NDg5ODFkZTBmNzQxNTQ5MGVkZDEwZjFjZTYzYmY5ODBjMWM1NDY3N2UxOTlhZWUzNzE5MjAxNmVjNjgiLCJleHAiOjE3NzgwNjc4MTZ9.060biZ3gHqqQfbfcnW3LmPSu8kbNK8acYLJCyyoRT5w"; 

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const uploadToPinata = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pinataJwtToken}`,
      },
      body: formData,
    });

    if (!res.ok) throw new Error("Failed to upload to IPFS");
    const data = await res.json();
    return data.IpfsHash;
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select an image");

    try {
      const hash = await uploadToPinata(file);
      setIpfsHash(hash);

      writeContract({
        address: contractAddress,
        abi,
        functionName: "setImage",
        args: [hash],
      });
    } catch (err) {
      console.error(err);
      alert("Upload or contract write failed");
    }
  };

  const handleGetImage = async () => {
    await refetch();
    setShowImage(true);
  };

  

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg space-y-6">
      <h2 className="text-2xl font-semibold text-center text-gray-700">
        Upload Image to IPFS & Blockchain
      </h2>

      <form onSubmit={handleUpload} className="space-y-4">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? "Uploading..." : "Upload & Store Hash"}
        </button>
      </form>

      {isConfirming && <p className="text-yellow-600">Waiting for confirmation...</p>}
      {isConfirmed && <p className="text-green-600">Transaction confirmed!</p>}
      {hash && (
        <p className="text-sm text-gray-600 break-words">
          Transaction Hash: {hash}
        </p>
      )}
      {error && (
        <p className="text-red-500 text-sm">
          Error: {error.shortMessage || error.message}
        </p>
      )}
      {ipfsHash && (
        <div className="text-sm text-gray-600">
          <p>IPFS Hash:</p>
          <a
            href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            {ipfsHash}
          </a>
        </div>
      )}

      <div className="pt-6 border-t">
        <h3 className="text-lg font-medium text-gray-700 mb-3">Get Stored Image</h3>
        <button
          onClick={handleGetImage}
          className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
        >
          Get Image from Blockchain
        </button>

        {showImage && currentImageHash && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-700">Current IPFS Hash:</p>
            <a
              href={`https://gateway.pinata.cloud/ipfs/${currentImageHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline break-words"
            >
              {currentImageHash}
            </a>
            <img
              src={`https://gateway.pinata.cloud/ipfs/${currentImageHash}`}
              alt="Stored on IPFS"
              className="rounded-lg mt-2 max-w-full h-auto border"
            />
          </div>
        )}
      </div>
    </div>
  );
}
