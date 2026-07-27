import { Anvil, Globe2, HardHat, Zap } from "lucide-react";
import { normalizeAvatar } from "../../utils/playerOptions";

const avatarIcons = {
  Acero: Anvil,
  Energia: Zap,
  Obra: HardHat,
  Mercado: Globe2,
};

export default function AvatarIcon({ avatar, size = 20, className }) {
  const Icon = avatarIcons[normalizeAvatar(avatar)] || Anvil;
  return <Icon aria-hidden="true" className={className} size={size} strokeWidth={2.4} />;
}
