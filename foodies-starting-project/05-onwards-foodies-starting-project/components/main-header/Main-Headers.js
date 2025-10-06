import Link from "next/link"
import logoImage from '@/assets/logo.png'
import classes from './Main-Headers.module.css'
import Image from "next/image"
import MainHeaderBackground from "./main-header-background"

export default function MainHeaders(){
    return(
        <>
        <MainHeaderBackground />
    <header className={classes.header}> 
        <Link className={classes.logo} href="/">
        <Image src={logoImage} alt="food logo" />
        NextLevel Food
        </Link>
    <nav className={classes.nav}>
        <ul>
            <li>
                <Link href="/meals">Browse meals</Link>
            </li>
            <li>
                <Link href="/community">Food Community</Link>
            </li>
        </ul>
    </nav>
    </header>
        </>
    )
}