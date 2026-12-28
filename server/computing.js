import { tagDifficulty } from './difficulty.js'

// Cipherhold keeps its own deck, so duels fought in the computing city draw
// only on computer science. Every row is unmatched by the general bank in
// server/questions.js and by Axiomoria's mathematics bank.
// Format matches those files: prompt, correct answer, then three distractors.
const bank = {
  'Code & algorithms': `
Which keyword defines a function in JavaScript?|function|define|func|def
Which data structure follows last in, first out?|Stack|Queue|Tree|Graph
What is the time complexity of binary search?|O(log n)|O(n)|O(n²)|O(1)
Which structure follows first in, first out?|Queue|Stack|Heap|Set
What does a loop do when its condition is never true?|Skips the body|Runs once|Crashes|Runs forever
Which sorting algorithm compares neighbouring pairs repeatedly?|Bubble sort|Merge sort|Quick sort|Heap sort
What does the acronym API stand for?|Application Programming Interface|Applied Program Input|Automatic Process Index|Application Process Instance
Which value marks "no value" in JavaScript?|null|zero|false|empty
What is a function that calls itself called?|Recursive|Iterative|Generic|Static
Which operator checks equality without type conversion in JavaScript?|===|==|=|!=
What is a variable that cannot be reassigned declared with?|const|let|var|static
Which structure maps keys to values?|Dictionary|Array|Stack|Queue
What does a compiler do?|Translates source code to machine code|Runs the program line by line|Stores data on disk|Formats the source
Which algorithm finds the shortest path in a weighted graph?|Dijkstra's|Bubble|Binary|Linear
What is the result of integer division 7 by 2?|3|3.5|4|2
Which error happens when code runs an illegal operation?|Runtime error|Syntax error|Logic error|Type error
What does refactoring change?|Structure without changing behaviour|Behaviour without changing structure|Only comments|Only variable names
Which of these is a Boolean value?|true|1|"yes"|null
What is an algorithm's worst-case "Big O" measuring?|Growth of running time|Lines of code|Memory on disk|Number of files
Which search checks every element in turn?|Linear search|Binary search|Hash lookup|Jump search`,

  'Data & memory': `
How many bits are in one byte?|8|4|16|32
How many bytes are in one kilobyte?|1024|1000|512|2048
Which numbering system uses base 2?|Binary|Decimal|Hexadecimal|Octal
What is binary 1010 in decimal?|10|8|12|5
What is the hexadecimal digit F in decimal?|15|16|10|5
How many bytes are in a megabyte?|1024 × 1024|1000|1024|1024 × 1024 × 1024
Which unit is larger?|Terabyte|Gigabyte|Megabyte|Kilobyte
What does RAM lose when power is removed?|Its stored data|Its speed|Its capacity|Its clock
What is the base of the hexadecimal system?|16|2|8|10
Which memory is fastest to access?|CPU cache|RAM|SSD|Hard disk
How many bits are in a nibble?|4|2|8|16
What is decimal 255 in hexadecimal?|FF|FE|EF|100
What does a bit store?|A single 0 or 1|A byte|A character|A word
Which storage keeps data when the power is off?|Flash drive|RAM|CPU register|Cache
What is binary 1111 in decimal?|15|11|16|7
How many bits are in a 32-bit word?|32|8|16|64
What does "volatile" memory mean?|Contents are lost without power|Contents are permanent|Contents are read-only|Contents are encrypted
Which is a type of primary storage?|RAM|SSD|DVD|USB stick
What is the binary of decimal 6?|110|100|101|111
How many kilobytes are in a megabyte?|1024|100|1000|512`,

  'Networks & the web': `
What does HTTP stand for?|HyperText Transfer Protocol|High Transfer Text Process|Hyperlink Text Transfer Program|Host Transfer Protocol
Which port does HTTPS use by default?|443|80|21|8080
What does DNS do?|Translates domain names to IP addresses|Encrypts traffic|Compresses files|Routes emails
Which protocol delivers web pages securely?|HTTPS|FTP|SMTP|Telnet
What does an IP address identify?|A device on a network|A domain owner|A browser|A file
Which protocol sends email?|SMTP|HTTP|FTP|SSH
What does URL stand for?|Uniform Resource Locator|Universal Reference Link|Uniform Routing Layer|User Request Line
Which device forwards packets between networks?|Router|Switch|Hub|Repeater
How many bits are in an IPv6 address?|128|32|64|256
What does LAN stand for?|Local Area Network|Long Access Node|Linked Address Network|Local Access Name
Which protocol is used for secure remote shell access?|SSH|FTP|HTTP|SMTP
What does a firewall do?|Filters network traffic|Compresses packets|Assigns addresses|Caches pages
Which status code means "Not Found"?|404|200|301|500
What does TCP guarantee that UDP does not?|Ordered, reliable delivery|Lower latency|Encryption|Compression
What does Wi-Fi use to carry data?|Radio waves|Sound waves|Light only|Copper only
Which record maps a domain name to an IPv4 address?|A record|MX record|CNAME|TXT record
What does the S in HTTPS stand for?|Secure|Server|Standard|Static
Which is a private IPv4 address?|192.168.0.1|8.8.8.8|1.1.1.1|93.184.216.34
What does a status code 200 mean?|OK|Redirect|Not Found|Server Error
Which protocol resolves names for the web?|DNS|DHCP|FTP|ARP`,

  'Hardware & systems': `
What does CPU stand for?|Central Processing Unit|Computer Program Unit|Central Program Utility|Control Processing Unit
What does the CPU's clock speed measure?|Cycles per second|Bits of memory|Core count|Watts used
Which component runs graphics computations?|GPU|PSU|SSD|NIC
What does an operating system do?|Manages hardware and programs|Builds the web page|Draws pixels only|Stores passwords
What does the ALU in a processor do?|Arithmetic and logic|Memory storage|Input handling|Clock timing
Which of these is an input device?|Keyboard|Monitor|Printer|Speaker
Which of these is an output device?|Speaker|Mouse|Keyboard|Scanner
What does SSD stand for?|Solid State Drive|Secure Storage Disk|System Startup Device|Static Serial Drive
What is a GPU well suited to?|Parallel computation|Serial file writing|Cooling|Power regulation
What does volatile memory lose without power?|Its contents|Its speed|Its capacity|Its interface
Which chip connects a computer to a network?|NIC|GPU|PSU|ALU
What does BIOS initialise when a computer starts?|Hardware|The browser|The network|The filesystem
Which part supplies power to the components?|Power supply|Motherboard|GPU|CPU
What does a cache store?|Frequently used data|Deleted files|Passwords|Drivers
Which is faster at reading large files?|SSD|Hard disk|Floppy disk|Optical disc
What does the motherboard connect?|Components to each other|Only the monitor|Only the keyboard|Only the network
Which architecture separates instructions and data fetching?|Harvard|Von Neumann|RISC|CISC
What does a register hold?|A small temporary value|A whole file|An entire program|A network packet
What is the purpose of a heatsink?|Dissipate heat|Increase voltage|Store data|Route signals
Which unit measures a display's pixel count?|Resolution|Refresh rate|Contrast|Brightness`,
}

export const computerQuestions = tagDifficulty(
  Object.entries(bank).flatMap(([category, rows]) =>
    rows
      .trim()
      .split('\n')
      .map((row) => {
        const [prompt, ...choices] = row.split('|')
        return { category, prompt, choices }
      })
  )
)
