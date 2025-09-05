import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["modal", "turboFrame", "loadingState"]

  connect() {
    // Cache the loading state for reuse
    this.cachedLoadingState = this.loadingStateTarget.outerHTML
  }

  disconnect() {
    // No cleanup needed!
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

  handleBackdropClick(event) {
    if (event.target === this.modalTarget) {
      this.close()
    }
  }

  handleEscape() {
    if (!this.modalTarget.classList.contains('hidden')) {
      this.close()
    }
  }

  updateTurboFrame(button) {
    if (this.hasTurboFrameTarget) {
      // Get values from the clicked button's data attributes
      const domId = button.dataset.modalDomidValue
      const showPath = button.dataset.modalUrlValue

      console.log('DOM ID:', domId)
      console.log('Show Path:', showPath)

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
