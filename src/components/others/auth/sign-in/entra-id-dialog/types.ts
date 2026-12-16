export interface DummyEntraAccount {
  name: string;
  email: string;
  tenant: string;
}

export interface EntraIdDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
}

export interface AccountTileProps {
  account: DummyEntraAccount;
  selected: boolean;
  onSelect: () => void;
}
