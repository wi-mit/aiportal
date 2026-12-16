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
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { mockOpenSshSha256Fingerprint } from "../../lib/ssh-key-fingerprint";
import { sshKeySchema } from "../../lib/schema";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";
import { useEffect } from "react";
import { z } from "zod";

type SshForm = z.infer<typeof sshKeySchema>;

const sampleSshPublicKey =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGdemoKeyOnlyNotForProduction demo@gpu-wizard";

interface SshKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onKeyAdded?: (keyId: string) => void;
}

export default function SshKeyDialog({ open, onOpenChange, onKeyAdded }: SshKeyDialogProps) {
  const t = useTranslations("gpuInstances.wizard.network.sshDialog");
  const { addSshKey, sshKeys } = useGpuInstancesStore();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SshForm>({
    resolver: zodResolver(sshKeySchema),
    defaultValues: { name: "", publicKey: sampleSshPublicKey },
  });

  useEffect(() => {
    if (open) {
      reset({ name: "", publicKey: sampleSshPublicKey });
    }
  }, [open, reset]);

  const onSubmit = handleSubmit((data) => {
    const duplicate = (sshKeys ?? []).some(
      (k) => k.publicKey.trim() === data.publicKey.trim(),
    );
    if (duplicate) {
      return;
    }
    const id = `key-${Date.now()}`;
    addSshKey({
      id,
      organizationId: "org-gitex-001",
      name: data.name,
      publicKey: data.publicKey,
      keyType: data.publicKey.includes("ed25519") ? "ed25519" : "rsa",
      fingerprint: mockOpenSshSha256Fingerprint(id),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    onKeyAdded?.(id);
    reset();
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="key-name">{t("name")}</Label>
            <Input id="key-name" {...register("name")} className="h-11 rounded-md" />
            {errors.name ? (
              <p className="text-sm text-brand-magenta-500">{errors.name.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="public-key">{t("publicKey")}</Label>
            <Textarea id="public-key" rows={4} {...register("publicKey")} />
            {errors.publicKey ? (
              <p className="text-sm text-brand-magenta-500">{errors.publicKey.message}</p>
            ) : null}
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
            <Button type="submit" className={gpuPrimaryActionClass}>
              {t("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
