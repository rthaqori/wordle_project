/**
 * Wrap a click handler so a mouse/touch click doesn't leave the button focused
 * (otherwise a later Enter keypress would re-activate it instead of submitting
 * a guess). Keyboard activation (event.detail === 0) keeps focus for a11y.
 */
export const onPress = (handler) => (event) => {
  if (event.detail > 0) event.currentTarget.blur();
  handler(event);
};
