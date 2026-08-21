Feature: Browse and Search Pokemon List

  As a trainer
  I want to browse all Pokemon page-by-page and search by name
  So that I can locate a specific Pokemon quickly

  Background:
    Given the trainer is on the pokedex home page

  @browse @pagination
  Rule: Browsing and pagination

  @browse-first-page
  Scenario: First page shows 20 Pokemon sorted by national dex number
    When the trainer loads the Pokemon list
    Then the trainer sees 20 Pokemon in the list
    And they are sorted by national dex number
    And the first Pokemon is Bulbasaur at dex number 1

  @browse-next
  Scenario: Navigate to the second page
    Given the Pokemon list is displayed
    When the trainer browses to page 2
    Then the trainer sees 20 Pokemon in the list
    And they are sorted by national dex number

  @browse-prev
  Scenario: Navigate back to the first page
    Given the trainer is on page 2
    When the trainer browses to page 1
    Then the trainer sees 20 Pokemon in the list
    And the first Pokemon is Bulbasaur at dex number 1

  @url @url-pagination
  Scenario: Current page is reflected in the URL
    Given the Pokemon list is displayed
    When the trainer browses to page 2
    Then the URL contains "page=2"
    And the list shows Pokemon for page 2

  @search
  Rule: Searching

  @url @url-search
  Scenario: Current search is reflected in the URL
    Given the search bar is visible
    When the trainer searches for "pikachu"
    Then the URL contains "q=pikachu"
    And the trainer sees Pikachu in the search results

  @exact @case-insensitive
  Scenario Outline: Search by exact name is case-insensitive
    Given the search bar is visible
    When the trainer searches for "<query>"
    Then the trainer sees "<pokemon>" at national dex number <dex>
    And the trainer sees its sprite

    Examples:
      | query   | pokemon | dex |
      | Pikachu | Pikachu | 25  |
      | pikachu | Pikachu | 25  |
      | DITTO   | Ditto   | 132 |

  @partial @partial-pikachu
  Scenario: Partial search returns matching Pokemon sorted by dex number
    Given the search bar is visible
    When the trainer searches for "pi"
    Then the trainer sees multiple results
    And they are sorted by national dex number
    And Pikachu at dex number 25 is in the results
    And Pichu at dex number 172 is in the results

  @no-results @empty-state
  Scenario: Search with no matches shows an empty state
    Given the search bar is visible
    When the trainer searches for "xyzzy"
    Then the trainer sees a "no results" message
    And the trainer sees 0 Pokemon in the list

  @reset-page
  Scenario: New search resets to page 1
    Given the trainer is on page 3
    When the trainer searches for "pikachu"
    Then the URL contains "q=pikachu"
    And the URL does not contain "page=3"

  @results-format
  Scenario: Search results show name, number, and sprite
    Given the search bar is visible
    When the trainer searches for "Pikachu"
    Then the trainer sees the name "Pikachu"
    And the trainer sees its national dex number "25"
    And the trainer sees its sprite image

  @all-visible
  Scenario: Search returns all Pokemon regardless of seen state
    Given the search bar is visible
    When the trainer searches for "Pikachu"
    Then the trainer sees Pikachu in the results
    And there is no seen-unlocked gating on the results

  @security
  Rule: Security

  @xss
  Scenario: Search query containing HTML is rendered as text
    Given the search bar is visible
    When the trainer searches for "<script>alert(1)</script>"
    Then the trainer sees the literal text "<script>alert(1)</script>" in the search field
    And no JavaScript alert dialog appears

  @input-validation @invalid-page
  Scenario Outline: Invalid page parameter redirects to a valid page
    Given the Pokemon list is displayed
    When the trainer views page "<param>"
    Then the trainer sees 20 Pokemon in the list
    And the first Pokemon is Bulbasaur at dex number 1
    And the URL does not contain "page=<param>"

    Examples:
      | param |
      | abc   |
      | 0     |
      | -5    |

  @availability @oversized-page
  Scenario: Oversized page parameter shows empty state without crashing
    Given the Pokemon list is displayed
    When the trainer views page "9999"
    Then the trainer does not see a crash
    And the trainer sees either an empty state or the last available page

  @sprite-cdn
  Scenario: Sprite images only load from trusted HTTPS sources
    When the trainer loads the Pokemon list
    Then every sprite image src starts with "https://raw.githubusercontent.com/"
    And no sprite image uses a "data:" or "javascript:" URL scheme
