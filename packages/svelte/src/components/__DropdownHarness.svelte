<script lang="ts">
  // Test-only harness: the standard notifications menu with a trigger that
  // carries its own click handler (createRawSnippet cannot attach handlers)
  // plus an outside button for outside-click tests.
  import Dropdown from "./Dropdown.svelte";
  import DropdownHead from "./DropdownHead.svelte";
  import DropdownItem from "./DropdownItem.svelte";
  import DropdownLink from "./DropdownLink.svelte";
  import DropdownSeparator from "./DropdownSeparator.svelte";

  let { onTriggerClick }: { onTriggerClick?: () => void } = $props();
</script>

<div>
  {#snippet trigger()}
    <button
      type="button"
      class="icon-btn"
      aria-label="Notifications"
      onclick={onTriggerClick}
    >
      bell
    </button>
  {/snippet}
  <Dropdown trigger={trigger}>
    <DropdownHead>
      <span>NOTIFICATIONS</span>
    </DropdownHead>
    <DropdownItem icon="check">Mark all read</DropdownItem>
    <DropdownSeparator />
    <DropdownLink href="/settings" icon="settings">
      Preferences
    </DropdownLink>
    <DropdownItem danger>Log out</DropdownItem>
  </Dropdown>
  <button type="button" data-testid="outside">outside</button>
</div>