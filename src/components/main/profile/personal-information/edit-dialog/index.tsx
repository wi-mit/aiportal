"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { zodResolver } from "@hookform/resolvers/zod";
import { getInitials } from "@/utils";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PersonalInfo } from "../types";
import AvatarUploadSection from "./avatar-upload-section";
import PersonalDetailsFields from "./personal-details-fields";
import { personalInfoSchema, type PersonalInfoFormData } from "./schema";
interface EditPersonalInfoDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: PersonalInfo;
  onSave: (data: PersonalInfo) => void;
}

export default function EditPersonalInfoDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
}: EditPersonalInfoDialogProps) {
  const [avatarFileUrl, setAvatarFileUrl] = useState<string | null>(null);

  const previewAvatarUrl = avatarFileUrl || initialData.avatarUrl || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    values: {
      firstName: initialData.firstName,
      lastName: initialData.lastName,
      email: initialData.email,
      phone: initialData.phone,
      bio: initialData.bio,
      avatarUrl: initialData.avatarUrl,
    },
    mode: "onTouched",
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setAvatarFileUrl(null);
    }
    onOpenChange(open);
  };

  const onSubmit = (formData: PersonalInfoFormData) => {
    const updatedFullName =
      `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
    onSave({
      ...initialData,
      avatarUrl: previewAvatarUrl,
      fullName: updatedFullName || initialData.fullName,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      bio: formData.bio?.trim() ?? "",
      socialLinks: initialData.socialLinks,
    });
    handleOpenChange(false);
  };

  const initials = getInitials(initialData.fullName || initialData.firstName);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] w-full overflow-hidden p-0 sm:max-w-2xl">
        <ScrollArea scrollbars="vertical" className="max-h-[90vh]">
          <div className="p-6 sm:p-8">
            <DialogHeader className="gap-1 sm:gap-2">
              <DialogTitle className="text-xl font-semibold text-gray-800 sm:text-2xl dark:text-white/90">
                Edit Personal Information
              </DialogTitle>
              <DialogDescription className="text-muted-foreground-sm">
                Update your details to keep your profile up-to-date.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-4 space-y-6"
              noValidate
            >
              <AvatarUploadSection
                previewAvatarUrl={previewAvatarUrl}
                fullName={initialData.fullName}
                fallbackLetter={initials}
                onAvatarChange={setAvatarFileUrl}
              />

              <PersonalDetailsFields register={register} errors={errors} />

              {/* Footer Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 pt-3 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                >
                  Close
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
