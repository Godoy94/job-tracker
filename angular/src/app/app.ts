import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './ui/footer';
import { Header } from './ui/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
})
export class App {}
