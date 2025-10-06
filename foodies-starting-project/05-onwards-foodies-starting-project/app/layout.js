// import { Main } from 'next/document';
import './globals.css';
import MainHeaders from '@/components/main-header/Main-Headers';

export const metadata = {
  title: 'NextLevel Food',
  description: 'Delicious meals, shared by a food-loving community.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
       

        <MainHeaders />
        {children}
      </body>
    </html>
  );
}
