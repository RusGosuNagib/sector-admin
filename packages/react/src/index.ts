/**
 * Sector UI — React adapter.
 *
 * Every component renders the exact markup/classes of the Sector admin
 * template, so `sector-ui-react/styles.css` reproduces the template's
 * visual identity 1:1.
 */

export { Icon, IconGlyph } from "./components/Icon.js";
export type { IconProps, IconGlyphProps } from "./components/Icon.js";

export { Button } from "./components/Button.js";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./components/Button.js";

export { IconButton } from "./components/IconButton.js";
export type { IconButtonProps } from "./components/IconButton.js";

export { Badge } from "./components/Badge.js";
export type { BadgeProps, BadgeVariant } from "./components/Badge.js";

export { Chip } from "./components/Chip.js";
export type { ChipProps, ChipVariant } from "./components/Chip.js";

export { Avatar } from "./components/Avatar.js";
export type { AvatarProps, AvatarSize } from "./components/Avatar.js";

export { Panel } from "./components/Panel.js";
export type { PanelProps } from "./components/Panel.js";

export { Stat } from "./components/Stat.js";
export type { StatProps, StatDelta } from "./components/Stat.js";

export { Alert } from "./components/Alert.js";
export type { AlertProps, AlertTone } from "./components/Alert.js";

export { Spinner } from "./components/Spinner.js";
export type { SpinnerProps, SpinnerSize } from "./components/Spinner.js";

export { Skeleton } from "./components/Skeleton.js";
export type { SkeletonProps } from "./components/Skeleton.js";

export { Progress } from "./components/Progress.js";
export type { ProgressProps } from "./components/Progress.js";

export { CircularProgress } from "./components/CircularProgress.js";
export type { CircularProgressProps, RingTone } from "./components/CircularProgress.js";

export { Input } from "./components/Input.js";
export type { InputProps } from "./components/Input.js";

export { Textarea } from "./components/Textarea.js";
export type { TextareaProps } from "./components/Textarea.js";

export { Select } from "./components/Select.js";
export type { SelectProps } from "./components/Select.js";

export { FormField } from "./components/FormField.js";
export type { FormFieldProps } from "./components/FormField.js";

export { InputGroup } from "./components/InputGroup.js";
export type { InputGroupProps } from "./components/InputGroup.js";

export { Checkbox } from "./components/Checkbox.js";
export type { CheckboxProps } from "./components/Checkbox.js";

export { Radio } from "./components/Radio.js";
export type { RadioProps } from "./components/Radio.js";

export { RadioCard } from "./components/RadioCard.js";
export type { RadioCardProps } from "./components/RadioCard.js";

export { Switch } from "./components/Switch.js";
export type { SwitchProps } from "./components/Switch.js";

export { SwitchRow } from "./components/SwitchRow.js";
export type { SwitchRowProps } from "./components/SwitchRow.js";

export { Tabs } from "./components/Tabs.js";
export type { TabsProps, TabsPanelProps } from "./components/Tabs.js";

export { Segmented } from "./components/Segmented.js";
export type { SegmentedProps } from "./components/Segmented.js";

export { Dropdown } from "./components/Dropdown.js";
export type {
  DropdownProps,
  DropdownItemProps,
  DropdownLinkProps,
  DropdownSeparatorProps,
  DropdownHeadProps,
} from "./components/Dropdown.js";

export { Tooltip } from "./components/Tooltip.js";
export type { TooltipProps } from "./components/Tooltip.js";

export { Modal } from "./components/Modal.js";
export type { ModalProps } from "./components/Modal.js";

export { Drawer } from "./components/Drawer.js";
export type { DrawerProps } from "./components/Drawer.js";

export { ToastProvider, useToast } from "./components/Toast.js";
export type { ToastApi, ToastOptions, ToastTone } from "./components/Toast.js";

export { Divider } from "./components/Divider.js";
export type { DividerProps } from "./components/Divider.js";

export { Text } from "./components/Text.js";
export type { TextProps, TextTone, TextSize, TextElement } from "./components/Text.js";

export { EmptyState } from "./components/EmptyState.js";
export type { EmptyStateProps } from "./components/EmptyState.js";

export { useFocusTrap } from "./hooks/useFocusTrap.js";
export type { FocusTrapOptions } from "./hooks/useFocusTrap.js";

export type { ItemDescriptor } from "@sector-ui/core";