# Fortnite Item Shop

Welcome to the fortnite item shop Web Viewer project! This project aims to provide a convenient way for Fortnite players to browse and explore all the items available in the fortnite item shop. Additionally, it includes a countdown timer to keep track of when the shop refreshes.

## Features

- **Item Catalog**: Browse through a comprehensive catalog of all the items currently available in the fortnite item shop. Get detailed information about each item, including its name, rarity, price, and any special features.
- **Countdown Timer**: Keep track of when the fortnite item shop refreshes with a built-in countdown timer. Never miss out on new items!
- **Responsive Design**: Enjoy a seamless browsing experience across different devices and screen sizes, as the web viewer is designed to be responsive and user-friendly.

## Class name mangling

Production builds (`next build`) replace each element's Tailwind class list with one generated class named after its component, e.g. `p-1 rounded-xl hover:outline` in `ItemCard` becomes `itemCard_zwo4`. The CSS for those classes is generated with `@apply`, so only the generated classes ship. `next dev` keeps the normal Tailwind classes.

- Code lives in `scripts/class-mangle/` (a webpack loader, a PostCSS plugin and a Tailwind content transform).
- Classes used by hand-written CSS in `src/**/*.css` (e.g. `bg-common`, `skeleton`) and `group`/`peer` keep their names.
- Only `className` attributes and module-level constants ending in `Class` are rewritten. Build class names dynamically from those, not from other strings.
- Set `MANGLE_CLASSES=false` to build without it.

## Contributing

Contributions are welcome! If you have any suggestions, bug fixes, or new features to add, please follow these steps:

1. Fork the repository.
2. Create a new branch for your feature: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add your feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a pull request and describe your changes.

## License

This project is licensed under the [BSD 3-Clause License](https://opensource.org/license/bsd-3-clause/).

## Acknowledgements
fortnite item shop API used in this project is provided by [fnbr.co](https://fnbr.co/).
