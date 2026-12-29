# Changelog

## 0.26.0

### Features

- page transitions using View Transitions API
- directional month switching animations
- not found page for invalid months and unknown routes

### Bug fixes

- update calendar window and selected month on date change
- sync current month with URL only after confirmed navigation
- remove focus listeners leak on home view
- prevent controls from crashing when month is missing
- copy index.html to 404.html on build

### Other

- move month navigation routing logic to helpers
- update AGENTS.md conventions and ESLint rules
- remove dead last calendar update date code

## 0.25.0

### Features

- shopping list bulk delete checked items button with confirmation

## 0.24.2

### Bug fixes

- fix menu bar and update button styles
- fix build (invalid css variable)

### Other

- update packages

## 0.24.1

### Bug fixes

- move update app button to menu bar

### Other

- update packages

## 0.24.0

### Features

- expense delete items by swipe

## 0.23.0

### Bug fixes

- remove page reload after data import

## 0.22.1

### Other

- change month switch buttons position

## 0.22.0

### Features

- add update app button

## 0.21.1

### Bug fixes

- shopping list last item shadow

## 0.21.0

### Features

- separate calculation of budgets by currency

## 0.20.0

### Features

- shopping list delete items by swipe


## 0.19.1

### Bug fixes

- glass effect

## 0.19.0

### Features

- glass effect

## 0.18.0

### Other

- update packages for node >= 22

## 0.17.0

### Features

- shopping list items drag and drop

## 0.16.1

### Bug Fixes

- fix theme meta tag

## 0.16.0

### Features

- dark theme

## 0.15.2

### Bug Fixes

- link colors
- icon color inside button component

## 0.15.0

### Features

- design update

## 0.14.0

### Other

- migrate from tailwind to pure css

## 0.13.1

### Bug Fixes

- locale date string

## 0.13.0

### Features

- shopping list

## 0.12.5

### Features

- months switcher

### Refactor

- BaseExpensesList
- BaseHeader
- BaseFooter
- BaseProgressBar
- some scss file tailwind -> css

### Bug Fixes

- layout height

### Other

- added animations for expenses list controls

## 0.11.0

### Refactor

- migrate icon library from heroicons to lucide icons

## 0.10.3

### Features

- last backup date

### Bug Fixes

- remove unnecessary meta tag
- daily budget settings
- months generator

### Other

- add missing packages
- update browser list

## 0.9.4

### Bug Fixes

- init expenses object

## 0.9.3

### Bug Fixes

- monthly budget update

## 0.9.0

### Features

- add data import

## 0.8.3

### Other

- update common store

## 0.8.1

### Other

- add toast component

## 0.8.0

### Features

- exportDataFromLocalStorage, importDataToLocalStorage

## 0.7.3

### Other

- add expense animations

## 0.7.2

### Bug Fixes

- input z-index

## 0.7.1

### Bug Fixes

- settings page padding

## 0.7.0

### Features

- new months header design

## 0.6.9

### Features

- remove futures days from list

## 0.6.8

### Features

- budget for the previous months

## 0.6.7-beta

### Other

- refactor BaseMenuBar component

## 0.6.6-beta

### Bug Fixes

- z-index conflict

## 0.6.4-beta

### Features

- add animations

## 0.6.2-beta

### Bug Fixes

- fix elements visibility

## 0.6.1-beta

### Other

- refactor BaseExpenseList component

## 0.6.0-beta

### Features

- new scenario for adding expenses

## 0.5.2-beta

### Other

- remove autofocus from input field

## 0.5.1-beta

### Features

- add autofocus to input field

## 0.5.0-beta

### Features

- desktop version

## 0.4.1-beta

### Bug Fixes

- refactor expenses list

## 0.3.7-beta

### Other

- add inputmode to input fields

## 0.3.6-beta

### Other

- fix page zoom on ios

## 0.3.5-beta

### Other

- pwa setup
- added title, description and keywords to the app

## 0.3.3-beta

### Bug Fixes

- different fixes

## 0.3.0-beta

### Features

- input success message

## 0.2.1-beta

### Bug Fixes

- fixed z-index issue

## 0.2.0-beta

### Features

- daily budget calculation
- monthly budget calculation

## 0.1.0-alpha

### Features

- project setup
- calendar generation
- daily budget setup
- currencies setup
- add expenses
- delete expenses
