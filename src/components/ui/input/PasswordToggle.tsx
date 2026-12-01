import { Eye, EyeOff } from "lucide-react";

type PasswordToggleProps = {
  visible: boolean;
  onToggle: () => void;
};

export function PasswordToggle({ visible, onToggle }: PasswordToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      aria-label={visible ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
    >
      {visible ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  );
}
