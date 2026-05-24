#!/usr/bin/env node
import { Command } from 'commander';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { HtmlConverter } from './converters/html.js';
import { TxtConverter } from './converters/txt.js';

const program = new Command();

program
  .name('md-convert')
  .description('Convert Markdown files to HTML or plain text')
  .argument('<input>', 'path to input Markdown file (.md)')
  .requiredOption('-t, --to <format>', 'output format: html or txt')
  .option('-o, --output <path>', 'write output to file instead of stdout')
  .option('--css <path>', 'path to custom CSS file (HTML output only)')
  .action((input, options) => {
    try {
      // Validate format
      if (!['html', 'txt'].includes(options.to)) {
        console.error(`Error: invalid format "${options.to}". Use "html" or "txt".`);
        process.exit(1);
      }

      // Validate input file
      if (!existsSync(input)) {
        console.error(`Error: input file not found: ${input}`);
        process.exit(1);
      }

      // Validate --css only with html
      if (options.css && options.to !== 'html') {
        console.error('Error: --css is only supported with --to html');
        process.exit(1);
      }

      // Validate --css file exists
      if (options.css && !existsSync(options.css)) {
        console.error(`Error: CSS file not found: ${options.css}`);
        process.exit(1);
      }

      // Read input
      const markdown = readFileSync(input, 'utf-8');

      // Convert
      let output;
      if (options.to === 'html') {
        const converter = new HtmlConverter({ cssFile: options.css || null });
        output = converter.convert(markdown);
      } else {
        const converter = new TxtConverter();
        output = converter.convert(markdown);
      }

      // Output
      if (options.output) {
        writeFileSync(options.output, output, 'utf-8');
      } else {
        process.stdout.write(output);
      }
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
