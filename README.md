# Modal with Stimulus and Hotwire - User Content Loading

This Rails application demonstrates how to implement a modal that dynamically loads user content using **Stimulus** (for JavaScript behavior) and **Hotwire Turbo** (for dynamic content loading). The modal provides a seamless user experience by loading content without full page refreshes.

## 🏗️ Architecture Overview

The implementation uses a combination of:
- **Stimulus Controllers** for JavaScript behavior and DOM manipulation
- **Turbo Frames** for dynamic content loading
- **Rails partials** for reusable content templates
- **Tailwind CSS** for styling

## 🔧 How It Works

### 1. Modal Structure (HTML/ERB)

The modal is defined in `app/views/users/index.html.erb`:

```erb
<div data-modal-target="modal"
     data-action="click->modal#handleBackdropClick keydown.escape->modal#handleEscape"
     class="fixed inset-0 bg-gray-600/20 backdrop-blur-sm bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
  <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
    <!-- Modal Content -->
    <div class="space-y-4">
      <%= turbo_frame_tag nil, loading: :lazy, src: nil, data: { modal_target: "turboFrame" } do %>
        <div data-modal-target="loadingState" class="w-full h-full flex justify-center items-center bg-gray-300 animate-pulse text-gray-300/30">loading...</div>
      <% end %>
    </div>
  </div>
</div>
```

**Key Points:**
- `data-controller="modal"` on the parent container initializes the Stimulus controller
- `data-modal-target="modal"` identifies the modal element
- `data-modal-target="turboFrame"` identifies the Turbo Frame for content loading
- `data-modal-target="loadingState"` caches the loading animation

### 2. Trigger Buttons

Each user has a "See user" button that triggers the modal:

```erb
<button data-action="click->modal#open"
        data-modal-url-value="<%= user_path(user) %>"
        data-modal-domid-value="<%= dom_id(user) %>"
        class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105">
  See user
</button>
```

**Key Points:**
- `data-action="click->modal#open"` calls the `open` method when clicked
- `data-modal-url-value` contains the URL to load user content
- `data-modal-domid-value` contains the unique DOM ID for the Turbo Frame

### 3. Stimulus Controller (`app/javascript/controllers/modal_controller.js`)

The Stimulus controller manages all modal behavior:

```javascript
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["modal", "turboFrame", "loadingState"]

  connect() {
    // Cache the loading state for reuse
    this.cachedLoadingState = this.loadingStateTarget.outerHTML
  }

  open(event) {
    // Update turbo frame with dynamic values from the clicked button
    this.updateTurboFrame(event.target)
    this.modalTarget.classList.remove('hidden')
  }

  close() {
    this.modalTarget.classList.add('hidden')
    // Reset turbo frame state
    this.resetTurboFrame()
  }

  updateTurboFrame(button) {
    if (this.hasTurboFrameTarget) {
      // Get values from the clicked button's data attributes
      const domId = button.dataset.modalDomidValue
      const showPath = button.dataset.modalUrlValue

      // Update the turbo frame ID and src
      const turboFrame = this.turboFrameTarget
      turboFrame.id = domId
      turboFrame.src = showPath
    }
  }

  resetTurboFrame() {
    if (this.hasTurboFrameTarget) {
      // Reset to placeholder values
      const turboFrame = this.turboFrameTarget
      turboFrame.id = undefined
      turboFrame.src = undefined

      // Restore the cached loading state
      turboFrame.innerHTML = this.cachedLoadingState
    }
  }
}
```

**Key Methods:**
- `connect()`: Caches the loading state when controller initializes
- `open(event)`: Updates Turbo Frame and shows modal
- `close()`: Hides modal and resets Turbo Frame
- `updateTurboFrame(button)`: Dynamically sets Turbo Frame ID and source URL
- `resetTurboFrame()`: Cleans up Turbo Frame state

### 4. Content Templates

#### User Partial (`app/views/users/_user.html.erb`)
```erb
<turbo-frame id="<%= dom_id user %>" class="w-full sm:w-auto my-5 space-y-5">
  <div>
    <strong class="block font-medium mb-1">First name:</strong>
    <%= user.first_name %>
  </div>
  <div>
    <strong class="block font-medium mb-1">Last name:</strong>
    <%= user.last_name %>
  </div>
  <div>
    <strong class="block font-medium mb-1">Email:</strong>
    <%= user.email %>
  </div>
</turbo-frame>
```

#### JSON Response (`app/views/users/show.json.jbuilder`)
```ruby
json.partial! "users/user", user: @user
```

## 🔄 Data Flow

1. **User clicks "See user" button**
   - Stimulus `open()` method is triggered
   - Button's data attributes are read (`data-modal-url-value`, `data-modal-domid-value`)

2. **Turbo Frame is updated**
   - Frame ID is set to the user's DOM ID
   - Frame source is set to the user's show URL
   - Modal becomes visible

3. **Content is loaded**
   - Turbo automatically makes a request to the show URL
   - Rails controller returns JSON response
   - JSON response renders the user partial
   - Content replaces the loading state in the Turbo Frame

4. **Modal interaction**
   - User can close via backdrop click, escape key, or close button
   - Turbo Frame is reset to initial state
   - Modal is hidden

## 🎯 Key Benefits

### Performance
- **Lazy loading**: Content only loads when modal opens
- **Cached loading state**: Reuses loading animation
- **No full page refresh**: Uses Turbo for seamless updates

### User Experience
- **Smooth animations**: Tailwind CSS transitions
- **Keyboard support**: Escape key closes modal
- **Backdrop dismissal**: Click outside to close
- **Loading feedback**: Visual loading state

### Developer Experience
- **Separation of concerns**: Stimulus handles behavior, Rails handles data
- **Reusable components**: Modal can work with any content
- **Clean code**: Minimal JavaScript, leverages Rails conventions

## 🚀 Usage

1. **Start the Rails server**:
   ```bash
   bin/dev
   ```

2. **Visit the users index page**:
   - Navigate to `http://localhost:3000`
   - Click any "See user" button
   - Modal opens with user content loaded dynamically

3. **Interact with the modal**:
   - Click outside to close
   - Press Escape key to close
   - Click the X button to close

## 🔧 Customization

### Adding New Content Types
1. Create a new partial in `app/views/`
2. Update the JSON response to use the new partial
3. The modal will automatically work with the new content

### Styling Changes
- Modify Tailwind classes in the modal HTML
- Update the Stimulus controller for different animations
- Customize the loading state appearance

### Additional Features
- Add form handling within the modal
- Implement modal stacking
- Add confirmation dialogs
- Integrate with other Stimulus controllers

## 📁 File Structure

```
app/
├── javascript/controllers/
│   └── modal_controller.js          # Stimulus controller
├── views/users/
│   ├── index.html.erb               # Main page with modal
│   ├── _user.html.erb              # User content partial
│   ├── show.html.erb               # Full user page
│   └── show.json.jbuilder          # JSON response
└── controllers/
    └── users_controller.rb          # Rails controller
```

This implementation demonstrates a clean, modern approach to building interactive modals in Rails applications using Stimulus and Hotwire, providing excellent performance and user experience.