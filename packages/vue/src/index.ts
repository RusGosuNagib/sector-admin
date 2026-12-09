/**
 * Sector UI — Vue 3 adapter.
 *
 * Every component renders the exact markup/classes of the Sector admin
 * template, so `@sector-ui/styles/styles.css` reproduces the template's
 * visual identity 1:1.
 */

export { Icon, IconGlyph } from "./components/Icon.js";
export { Button } from "./components/Button.js";
export type { ButtonVariant, ButtonSize } from "./components/Button.js";
export { IconButton } from "./components/IconButton.js";
export { Input } from "./components/Input.js";
export { Textarea } from "./components/Textarea.js";
export { Select } from "./components/Select.js";
export { FormField } from "./components/FormField.js";
export { InputGroup } from "./components/InputGroup.js";
export { Checkbox } from "./components/Checkbox.js";
export { Radio } from "./components/Radio.js";
export { RadioCard } from "./components/RadioCard.js";
export { Switch } from "./components/Switch.js";
export { SwitchRow } from "./components/SwitchRow.js";
export { Badge } from "./components/Badge.js";
export type { BadgeVariant } from "./components/Badge.js";
export { Chip } from "./components/Chip.js";
export type { ChipVariant } from "./components/Chip.js";
export { Spinner } from "./components/Spinner.js";
export type { SpinnerSize } from "./components/Spinner.js";
export { Divider } from "./components/Divider.js";
export { Panel } from "./components/Panel.js";
export { Stat } from "./components/Stat.js";
export type { StatDelta } from "./components/Stat.js";
export { Alert } from "./components/Alert.js";
export type { AlertTone } from "./components/Alert.js";
export { Skeleton } from "./components/Skeleton.js";
export { Progress } from "./components/Progress.js";
export { CircularProgress } from "./components/CircularProgress.js";
export type { RingTone } from "./components/CircularProgress.js";
export { Avatar } from "./components/Avatar.js";
export type { AvatarSize } from "./components/Avatar.js";
export { EmptyState } from "./components/EmptyState.js";
export { Text } from "./components/Text.js";
export type { TextElement, TextTone, TextSize } from "./components/Text.js";
export { Tooltip } from "./components/Tooltip.js";
export type { SlotContent } from "./types.js";
export { Tabs, TabsPanel } from "./components/Tabs.js";
export { Segmented } from "./components/Segmented.js";
export {
  Dropdown,
  DropdownItem,
  DropdownLink,
  DropdownSeparator,
  DropdownHead,
} from "./components/Dropdown.js";
export { Modal } from "./components/Modal.js";
export { Drawer } from "./components/Drawer.js";
export { ToastProvider } from "./components/Toast.js";
export { useToast } from "./composables/useToast.js";
export type { ToastApi, ToastOptions, ToastTone } from "./composables/useToast.js";