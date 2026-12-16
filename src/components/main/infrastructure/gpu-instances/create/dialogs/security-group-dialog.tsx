"use client";

import { Button } from "@/components/ui/button";
import { gpuOutlineActionClass, gpuPrimaryActionClass } from "../../shared/gpu-button-classes";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";

interface SecurityGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SecurityGroupDialog({
  open,
  onOpenChange,
}: SecurityGroupDialogProps) {
  const t = useTranslations("gpuInstances.wizard.network.sgDialog");
  const { addSecurityGroup } = useGpuInstancesStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [protocol, setProtocol] = useState("tcp");
  const [port, setPort] = useState("22");
  const [source, setSource] = useState("10.0.0.0/8");

  const save = () => {
    if (!name.trim()) {
      return;
    }
    addSecurityGroup({
      id: `sg-${Date.now()}`,
      organizationId: "org-gitex-001",
      networkId: "*",
      name: name.trim(),
      description:
        description.trim() ||
        `${protocol.toUpperCase()} ${port} from ${source}`,
      isPlatformManaged: false,
      editable: true,
      inboundRules: [
        {
          id: `rule-${Date.now()}`,
          protocol: protocol.toUpperCase() as "TCP" | "UDP",
          fromPort: Number(port) || 22,
          toPort: Number(port) || 22,
          sourceCidr: source,
          description: "Custom inbound rule",
        },
      ],
      outboundSummary: "Allow outbound traffic.",
    });
    setName("");
    setDescription("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <DialogInput label={t("name")} value={name} onChange={setName} />
          <DialogInput
            label={t("description")}
            value={description}
            onChange={setDescription}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("protocol")}</Label>
              <Select
                value={protocol}
                onValueChange={(v) => v && setProtocol(v)}
              >
                <SelectTrigger className="h-11 rounded-md">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tcp">TCP</SelectItem>
                  <SelectItem value="udp">UDP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogInput label={t("port")} value={port} onChange={setPort} />
          </div>
          <DialogInput label={t("source")} value={source} onChange={setSource} />
          <p className="text-xs text-gray-500">{t("sourceHint")}</p>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className={gpuOutlineActionClass}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="button" className={gpuPrimaryActionClass} onClick={save}>
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-md"
      />
    </div>
  );
}
