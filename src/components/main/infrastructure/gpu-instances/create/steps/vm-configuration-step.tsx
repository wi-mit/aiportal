"use client";

import BasicInformationStep from "./basic-information-step";
import EnvironmentStep from "./environment-step";
import GpuConfigurationStep from "./gpu-configuration-step";

export default function VmConfigurationStep() {
  return (
    <div className="space-y-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      <BasicInformationStep />
      <GpuConfigurationStep />
      <EnvironmentStep />
    </div>
  );
}