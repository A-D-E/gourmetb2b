# Ninox Nexus Shop - B2B E-Commerce Platform

<p align="center">
  <img src="/public/logo.svg" alt="Ninox Nexus Shop Logo" width="200" />
</p>

<p align="center">
  <strong>A modern B2B e-commerce platform for Spanish gourmet products</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#development">Development</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#contributing">Contributing</a>
</p>

---

## 🎯 Overview

Ninox Nexus Shop is a specialized B2B e-commerce platform designed for wholesale distribution of Spanish gourmet products to restaurants, hotels, and specialty shops. The platform offers a streamlined ordering experience with multi-language support, real-time inventory management, and comprehensive business features.

## ✨ Features

### Core Functionality
- 🛒 **Shopping Cart & Checkout** - Intuitive cart management with persistent state
- 📦 **Order Management** - Track orders from placement to delivery
- ❤️ **Wishlist** - Save products for future ordering
- 🌍 **Multi-language Support** - Available in German, English, Spanish, and French
- 📊 **B2B Pricing** - Net prices with VAT calculations
- 📱 **Responsive Design** - Optimized for desktop and mobile devices

### Business Features
- 👥 **Company Profiles** - Manage business information and tax details
- 📈 **Analytics Dashboard** - Track sales and order statistics
- 📄 **PDF/CSV Export** - Generate invoices and export data
- 🔐 **JWT Authentication** - Secure login system
- 🔄 **Real-time Updates** - Live inventory and pricing

### User Experience
- 🎨 **Modern UI** - Clean interface built with Tailwind CSS
- ⚡ **Fast Performance** - Optimized with Vite
- 🔍 **Advanced Search** - Filter by category, price, and availability
- 📧 **Email Integration** - Order confirmations and updates

## 🛠 Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Zustand** - State management
- **React Router v6** - Routing
- **i18next** - Internationalization
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Infrastructure
- **Docker** - Containerization
- **Nginx** - Web server
- **GitHub Actions** - CI/CD

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ninox-nexus-shop.git
   cd ninox-nexus-shop
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration

4. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at http://localhost:8080

### Demo Credentials
```
Username: demo@example.com
Password: demo123
```

## 💻 Development

### Available Scripts

```bash
npm run dev          # Start development server on port 8080
npm run build        # Build for production
npm run build:dev    # Build for development
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Project Structure

```
ninox-nexus-shop/
├── src/
│   ├── components/      # Reusable components
│   ├── pages/          # Page components
│   ├── services/       # API services
│   ├── store/          # Zustand store
│   ├── i18n/           # Translations
│   ├── lib/            # Utilities
│   └── types/          # TypeScript types
├── public/             # Static assets
├── docker/             # Docker configurations
└── docs/              # Documentation
```

### Code Style

- We use ESLint for code linting
- Prettier for code formatting
- Follow React best practices
- Use TypeScript for type safety

### API Integration

The app connects to a backend API. Configure the API endpoint in your `.env` file:

```env
VITE_API_URL=https://your-api-endpoint.com
```

## 🐳 Docker Deployment

### Development
```bash
docker-compose up
```

### Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Dokploy Deployment
```bash
docker-compose -f docker-compose.dokploy.yml up -d
```

## 🧪 Testing

```bash
npm run test          # Run tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

## 📚 Documentation

- [API Documentation](docs/api.md)
- [Component Documentation](docs/components.md)
- [Deployment Guide](docs/deployment.md)
- [Contributing Guide](CONTRIBUTING.md)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).

### How to Contribute

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Deployed with [Dokploy](https://dokploy.com/)

## 📞 Support

For support, email support@ninox-nexus-shop.com or open an issue on GitHub.

---

<p align="center">
  Made with ❤️ by the q23.medien Team in Berlin
</p>