import {
  Coffee,
  CookingPot,
  CupSoda,
  Droplet,
  Flame,
  Globe2,
  Leaf,
  Mountain,
  Package,
  Sparkles,
  Sprout,
  Wrench,
} from 'lucide-react'

export const CAT_ICON = {
  beans: Coffee,
  pure: Flame,
  brazil: Globe2,
  ethiopia: Sprout,
  colombia: Mountain,
  india: Leaf,
  instant: Sparkles,
  drinks: CupSoda,
  copper: CookingPot,
  barista: Wrench,
  specialty: Wrench,
  sauce: Droplet,
  extras: Package,
  supplies: Package,
  syrups: Droplet,
}

export const catIcon = (id) => CAT_ICON[id] || Coffee
