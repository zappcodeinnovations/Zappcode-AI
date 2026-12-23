export const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/** Brings the message form into view and puts the cursor in its first field. */
export const goToForm = () => {
  goTo('contact-form');
  document.getElementById('london-fullName')?.focus({ preventScroll: true });
};
