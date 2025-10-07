"use client";
import Link from "next/link";
import logoImage from "@/assets/logo.png";
import classes from "./Main-Headers.module.css";
import Image from "next/image";
import MainHeaderBackground from "./main-header-background";
import { usePathname } from "next/navigation";
import NavLink from "../nav-link/nav-link";

export default function MainHeaders() {
    const path = usePathname();
    return (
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
                        <NavLink href='/meals'>Browse meals</NavLink>
                        </li>
                        <li>
                        <NavLink href='/community'>Food Community</NavLink>
                        </li>
                    </ul>
                </nav>
            </header>
        </>
    );
}
