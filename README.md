# 🍕 Food Delivery App

A modern, responsive web application for ordering food online with an intuitive user interface and seamless shopping experience.

## ✨ Features

- **Browse Restaurants** - Explore a wide variety of restaurants and cuisines
- **Browse Menus** - View detailed menus with food items, descriptions, and prices
- **Add to Cart** - Easy-to-use shopping cart functionality
- **Checkout** - Secure and simple checkout process
- **Order Tracking** - Track your orders in real-time
- **User Authentication** - Secure user login and registration
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile devices
- **Search & Filter** - Find restaurants and dishes by cuisine, rating, and more

## Local development

Use Node.js 24, npm and Docker Desktop. Run these commands from the repository root on a fresh clone.

```sh
npm ci --prefix backend
npm ci --prefix frontend
npm ci --prefix admin
cp -n backend/.env.example backend/.env
docker compose up -d --wait mongo
```

Fill in the private values in `backend/.env`. Generate a local JWT secret with `openssl rand -hex 32`. Use a Stripe test secret and development Cloudinary credentials. Keep the local MongoDB URL from the template. Each developer has a separate database in a Docker volume on their computer.

Start the three processes in separate terminals from the repository root.

| Service | Command | Address |
| --- | --- | --- |
| Express API | `npm run server --prefix backend` | http://127.0.0.1:3000 |
| Customer app | `npm run dev --prefix frontend` | http://localhost:5173 |
| Admin | `npm run dev --prefix admin` | http://localhost:5174/list |

A fresh database starts empty. Add dishes at http://localhost:5174/add. Image uploads use the configured Cloudinary account. Local checkout returns to the customer app via `FRONTEND_URL`.

For later sessions, start Docker Desktop, run `docker compose up -d --wait mongo` and start the three processes. Stop them with Ctrl+C in each terminal and run `docker compose stop mongo` to stop the database and keep the data.

## 💻 Usage

1. **Browse Restaurants** - Start by selecting a restaurant from the home page
2. **View Menu** - Click on a restaurant to see available food items
3. **Add Items** - Click "Add to Cart" to add dishes to your order
4. **Review Cart** - Check your cart to view selected items and total price
5. **Checkout** - Proceed to checkout and complete your order
6. **Track Order** - Monitor your order status after placing it

## 🎨 Features in Detail

### User Interface
- Clean and intuitive navigation
- High-quality food images
- Easy-to-read menu descriptions
- Quick-access cart button

### Shopping Experience
- One-click item addition
- Cart quantity adjustment
- Order summary before checkout
- Estimated delivery time

### Responsive Design
- Mobile-first approach
- Optimized for all screen sizes
- Touch-friendly buttons and controls

## 🔧 Configuration

The customer and admin dev servers use the local API. Production builds default to the hosted API. To override the endpoint, set `VITE_API_URL` in the relevant app’s `.env.local` before starting or building it. Vite exposes these values to browsers. Keep all secrets in the backend.

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Future Enhancements

- [ ] User profile management
- [ ] Order history
- [ ] Multiple payment methods
- [ ] Favorite restaurants/dishes
- [ ] Reviews and ratings
- [ ] Advanced search and filtering
- [ ] Real-time notifications
- [ ] Loyalty program
- [ ] Multiple language support
- [ ] Backend integration with API

## 🐛 Known Issues

- Please check the [Issues](https://github.com/Sakshiparihar46/foodDelieveryApp/issues) page for known bugs and limitations

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Sakshi Parihar**
- GitHub: [@Sakshiparihar46](https://github.com/Sakshiparihar46)

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Documentation](https://github.com/Sakshiparihar46/foodDelieveryApp/wiki)
2. Open an [Issue](https://github.com/Sakshiparihar46/foodDelieveryApp/issues)
3. Contact the project maintainers
4. live link: ([https://food-delievery-app-cmfj.vercel.app)

## screenshot
<img width="1366" height="768" alt="Screenshot (2654)" src="https://github.com/user-attachments/assets/af285a28-288d-478b-a197-bd38937eef53" />
<img width="1366" height="768" alt="Screenshot (2656)" src="https://github.com/user-attachments/assets/e6aca8da-a33b-460c-a4dc-551f17c65977" />
<img width="1366" height="768" alt="Screenshot (2659)" src="https://github.com/user-attachments/assets/625c62e8-bc90-485a-a814-033a4f407e8b" />
<img width="1366" height="768" alt="Screenshot (2660)" src="https://github.com/user-attachments/assets/5d47dbe6-4197-44e3-b0c9-29f60fc272b6" />
<img width="1366" height="768" alt="Screenshot (2662)" src="https://github.com/user-attachments/assets/9f7aa82f-fbaa-48ac-b7b4-225fce1314f1" />
<img width="1366" height="768" alt="Screenshot (2664)" src="https://github.com/user-attachments/assets/6fe13046-ccb6-4509-94f7-af8cb1232623" />



## 🙏 Acknowledgments

- Thanks to all contributors and users
- Inspiration from popular food delivery platforms
- Community feedback and suggestions

---

**Happy Ordering! 🚀**

*Last Updated: May 2026*
