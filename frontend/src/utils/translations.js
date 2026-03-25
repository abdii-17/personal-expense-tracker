import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'Expense Tracker', welcome: 'Welcome', balance: 'Balance',
      income: 'Income', expenses: 'Expenses', addTransaction: 'Add Transaction',
      cancel: 'Cancel', save: 'Save', delete: 'Delete', transactions: 'Transactions',
      logout: 'Logout', login: 'Login', register: 'Register', email: 'Email',
      password: 'Password', name: 'Name', amount: 'Amount', category: 'Category',
      description: 'Description', date: 'Date', action: 'Action',
      expenseType: 'Expense', incomeType: 'Income', forgotPassword: 'Forgot Password?',
      resetPassword: 'Reset Password', sendResetLink: 'Send Reset Link',
      noAccount: "Don't have an account?", haveAccount: 'Already have an account?',
      currency: 'Currency', exportExcel: 'Export Excel', charts: 'Charts',
      pieChart: 'Pie Chart', barChart: 'Bar Chart', lineChart: 'Line Chart',
      calculator: 'Calculator', noTransactions: 'No transactions yet. Add your first transaction!'
    }
  },
  am: {
    translation: {
      appName: 'የግል ወጪ መከታተያ', welcome: 'እንኳን ደህና መጡ', balance: 'ቀሪ ሂሳብ',
      income: 'ገቢ', expenses: 'ወጪ', addTransaction: 'ግብይት ያክሉ',
      cancel: 'ሰርዝ', save: 'አስቀምጥ', delete: 'ሰርዝ', transactions: 'ግብይቶች',
      logout: 'ውጣ', login: 'ግባ', register: 'ተመዝገብ', email: 'ኢሜይል',
      password: 'የይለፍ ቃል', name: 'ስም', amount: 'መጠን', category: 'ምድብ',
      description: 'መግለጫ', date: 'ቀን', action: 'ድርጊት',
      expenseType: 'ወጪ', incomeType: 'ገቢ', forgotPassword: 'ይለፍ ቃል ረሱ?',
      resetPassword: 'ይለፍ ቃል ዳግም አስጀምር', sendResetLink: 'የዳግም ማስጀመሪያ ሊንክ ላክ',
      noAccount: 'አካውንት የለም?', haveAccount: 'አካውንት አለዎት?',
      currency: 'ምንዛሪ', exportExcel: 'ወደ ኤክሴል ላክ', charts: 'ገበታዎች',
      pieChart: 'ክብ ገበታ', barChart: 'አሞሌ ገበታ', lineChart: 'መስመር ገበታ',
      calculator: 'ካልኩሌተር', noTransactions: 'ምንም ግብይቶች የሉም። የመጀመሪያ ግብይትዎን ያክሉ!'
    }
  },
  om: {
    translation: {
      appName: 'Hojiin Baasaa Dhuunfaa', welcome: 'Baga nagaan dhuftan', balance: 'Haftee herregaa',
      income: 'Galii', expenses: 'Baasii', addTransaction: 'Mirkaneessa Iddasi',
      cancel: 'Haqi', save: 'Olkaasi', delete: 'Haqi', transactions: 'Mirkaneessota',
      logout: 'Ba\'i', login: 'Seeni', register: 'Galmaa\'i', email: 'Imeelii',
      password: 'Jecha Icciitii', name: 'Maqaa', amount: 'Baay\'ina', category: 'Ramaddii',
      description: 'Ibsa', date: 'Guyyaa', action: 'Gocha',
      expenseType: 'Baasii', incomeType: 'Galii', forgotPassword: 'Jecha Icciitii dagadde?',
      resetPassword: 'Jecha Icciitii Haaromsi', sendResetLink: 'Linking Haaromsaa Ergi',
      noAccount: 'Akaawuntii hin qabduu?', haveAccount: 'Akaawuntii qabdaa?',
      currency: 'Maallaqa', exportExcel: 'Excelitti Ergi', charts: 'Giraafiiwwan',
      pieChart: 'Giraafii Maramaa', barChart: 'Giraafii Ulee', lineChart: 'Giraafii Sararaa',
      calculator: 'Herregaa', noTransactions: 'Mirkaneessoonni hin jiran. Mirkaneessa keessan kan jalqabaa idaasaa!'
    }
  }
};

i18n.use(initReactI18next).init({ resources, lng: localStorage.getItem('language') || 'en', fallbackLng: 'en' });

export default i18n;