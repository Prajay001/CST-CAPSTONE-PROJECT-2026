// End-to-end tests for Subscription Sniper (runs against the deployed site).
// Cypress 16 reads secrets with cy.env() (Cypress.env() was removed).
// The values come from cypress.env.json, which is not committed to git.
function login() {
    cy.env(['TEST_EMAIL', 'TEST_PASSWORD']).then(({ TEST_EMAIL, TEST_PASSWORD }) => {
        cy.visit('/login')
        cy.get('input[type="email"]').type(TEST_EMAIL)
        cy.get('input[type="password"]').type(TEST_PASSWORD, { log: false })
        cy.contains('button', 'Log in').click()
        cy.url().should('include', '/dashboard')
    })
}

function addSubscription(name, cost) {
    cy.get('input[placeholder="e.g. Netflix"]').clear().type(name)
    cy.get('input[placeholder="15.99"]').clear().type(String(cost))
    cy.get('input[type="date"]').first().type('2027-06-15')
    cy.contains('button', 'Add subscription').click()
    cy.contains(name).should('be.visible')
}

// Deletes every subscription the test account has, so each test starts clean.
function clearAll() {
    cy.get('body').then(($body) => {
        if ($body.find('button:contains("Delete")').length > 0) {
            cy.contains('button', 'Delete').click()
            cy.contains('button', /^yes/i).click()
            cy.wait(800)
            clearAll()
        }
    })
}

function openCleanSubscriptions() {
    login()
    cy.visit('/subscriptions')
    cy.contains('Your list').should('be.visible')
    cy.wait(1500)
    clearAll()
}

describe('Login and logout (TC-E2E-01)', () => {
    it('logs in, reaches the Dashboard, then logs out', () => {
        login()
        cy.contains('h1, h2', 'Dashboard').should('be.visible')
        cy.contains('Monthly Burn Rate').should('be.visible')
        cy.contains('Log Out').click()
        cy.url().should('include', '/login')
        cy.contains('Log in').should('be.visible')
    })
})

describe('Subscriptions (TC-E2E-02 and TC-E2E-03)', () => {
    beforeEach(() => {
        openCleanSubscriptions()
    })

    it('adds a subscription and shows it in the list (TC-E2E-02)', () => {
        addSubscription('Cypress Add Test', 10)
        cy.contains('tr', 'Cypress Add Test').should('contain', '$10.00')
    })

    it('deletes a subscription after the on-screen confirmation (TC-E2E-03)', () => {
        addSubscription('Cypress Delete Me', 5)
        cy.contains('tr', 'Cypress Delete Me').within(() => {
            cy.contains('button', 'Delete').click()
        })
        cy.contains('button', /^yes/i).click()
        cy.contains('Cypress Delete Me').should('not.exist')
    })
})

describe('Dashboard numbers (TC-E2E-04)', () => {
    beforeEach(() => {
        openCleanSubscriptions()
    })

    it('shows a Monthly Burn Rate of $45.00 for three monthly subscriptions', () => {
        addSubscription('Cypress A', 10)
        addSubscription('Cypress B', 15)
        addSubscription('Cypress C', 20)
        cy.visit('/dashboard')
        cy.contains('Monthly Burn Rate').should('be.visible')
        cy.contains('$45.00').should('be.visible')
        cy.contains('$540.00').should('be.visible')
    })
})