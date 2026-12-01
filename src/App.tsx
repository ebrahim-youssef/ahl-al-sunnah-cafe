import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer/Footer'
import { Header } from './components/Header/Header'
import { InstallPrompt } from './components/InstallPrompt/InstallPrompt'
import { About } from './sections/About/About'
import { Contact } from './sections/Contact/Contact'
import { Feedback } from './sections/Feedback/Feedback'
import { Hero } from './sections/Hero/Hero'
import { Menu } from './sections/Menu/Menu'

function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Menu />
        <About />
        <Feedback />
        <Contact />
      </main>
      <Footer />
      <InstallPrompt />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  )
}
