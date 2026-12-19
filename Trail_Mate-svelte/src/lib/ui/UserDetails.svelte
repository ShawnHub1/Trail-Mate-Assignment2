<script lang="ts">
  let { firstName = $bindable(""), lastName = $bindable("") } = $props();
</script>

<div class="field is-horizontal">
  <div class="field-body">
    <div class="field">
      <label class="label" for="first-name">First name</label>
      <div class="control has-icons-left">
        <input
          id="first-name"
          bind:value={firstName}
          class="input"
          type="text"
          placeholder="First Name"
          name="firstName"
          autocomplete="given-name"
          required
        />
        <span class="icon is-small is-left">
          <i class="fa fa-id-card"></i>
        </span>
      </div>
    </div>
    <div class="field">
      <label class="label" for="last-name">Last name</label>
      <div class="control has-icons-left">
        <input
          id="last-name"
          bind:value={lastName}
          class="input"
          type="text"
          placeholder="Last Name"
          name="lastName"
          autocomplete="family-name"
          required
        />
        <span class="icon is-small is-left">
          <i class="fa fa-id-card"></i>
        </span>
      </div>
    </div>
  </div>
</div>
