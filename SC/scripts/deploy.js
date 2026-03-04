const hre = require("hardhat");

async function main() {
  const ImageStorage = await hre.ethers.getContractFactory("ImageStorage");
  const imageStorage = await ImageStorage.deploy();

  await imageStorage.waitForDeployment(); 
  const address = await imageStorage.getAddress(); 

  console.log(`✅ Contract deployed to: ${address}`);
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
