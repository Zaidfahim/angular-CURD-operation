describe('Accessories Module', () => {
  beforeEach(() => {
    cy.visit('/accessories');
  });

  it('loads the list page', () => {
    cy.contains('New').should('be.visible');
    cy.contains('Name').should('exist');
  });

  it('can search accessories', () => {
    cy.get('input[placeholder="Search by name or description"]')
      .type('Mouse pad');

    cy.contains('Mouse pad').should('exist');
  });

  it('opens the create dialog', () => {
    cy.contains('New').click();
    cy.get('mat-dialog-container').should('be.visible');
    cy.contains('New Accessory').should('exist');
  });
});
