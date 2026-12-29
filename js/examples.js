// Playground examples: written with AI to experiment with the manual's examples.
// They are not part of the PHP manual. Each entry belongs to the snippet in content/
// that contains its `for` text, and lists [button title, code].
const php = (code) => `<?php\n${code.trim()}\n`;

export const EXAMPLES = [
    { for: '// Variable $a is undefined', variants: [
        ['global keyword', php(`
$counter = 0;

function visit() {
    global $counter;   // try removing this line
    $counter++;
}

visit();
visit();
echo "Visits: $counter\\n";
`)],
        ['Arrow functions see outside', php(`
$tax = 0.21;

$withTax = fn(float $price) => $price * (1 + $tax);
echo $withTax(100), "\\n";

$tax = 0.05;              // does the function notice?
echo $withTax(100), "\\n";
`)],
        ['static remembers', php(`
function nextId(): int {
    static $id = 0;    // try without "static"
    return ++$id;
}

echo nextId(), " ", nextId(), " ", nextId(), "\\n";
`)],
    ] },
    { for: '|> htmlentities(...)', variants: [
        ['Make a URL slug', php(`
$slug = "  PHP 8.6 is here!  "
    |> trim(...)
    |> strtolower(...)
    |> (fn($s) => preg_replace('/[^a-z0-9]+/', '-', $s))
    |> (fn($s) => trim($s, '-'));

echo $slug, "\\n";
`)],
        ['Number crunching', php(`
$result = range(1, 10)
    |> (fn($n) => array_filter($n, fn($x) => $x % 2 === 0))
    |> (fn($n) => array_map(fn($x) => $x ** 2, $n))
    |> array_sum(...);

echo "Sum of even squares: $result\\n";
`)],
        ['Peek between steps', php(`
function peek(mixed $value): mixed {
    echo json_encode($value), "\\n";
    return $value;
}

"c,a,b"
    |> (fn($s) => explode(',', $s))
    |> peek(...)
    |> (function (array $a) { sort($a); return $a; })
    |> peek(...);
`)],
    ] },
    { for: 'class Rectangle', variants: [
        ['A set hook that validates', php(`
class Temperature {
    public float $celsius = 0 {
        set {
            if ($value < -273.15) {
                throw new ValueError("Below absolute zero");
            }
            $this->celsius = $value;
        }
    }

    public float $fahrenheit {
        get => $this->celsius * 9 / 5 + 32;
        set { $this->celsius = ($value - 32) * 5 / 9; }
    }
}

$t = new Temperature();
$t->fahrenheit = 212;
echo $t->celsius, "\\n";

$t->celsius = -300;   // what happens?
`)],
        ['Computed full name', php(`
class Person {
    public string $full {
        get => "$this->first $this->last";
        set { [$this->first, $this->last] = explode(' ', $value, 2); }
    }

    public function __construct(public string $first = '', public string $last = '') {}
}

$p = new Person('Rasmus', 'Lerdorf');
echo $p->full, "\\n";

$p->full = 'Ada Lovelace';
var_dump($p);
`)],
    ] },
    { for: 'function input_parser', variants: [
        ['Endless generator', php(`
function fibonacci() {
    [$a, $b] = [0, 1];
    while (true) {
        yield $a;
        [$a, $b] = [$b, $a + $b];
    }
}

foreach (fibonacci() as $i => $number) {
    if ($i === 15) break;   // try 50, then 100
    echo "$number ";
}
`)],
        ['Lazy: who runs when?', php(`
function numbers() {
    foreach ([1, 2, 3] as $n) {
        echo "  producing $n\\n";
        yield $n;
    }
}

foreach (numbers() as $n) {
    echo "consuming $n\\n";
}
`)],
        ['Send values back in', php(`
function total() {
    $sum = 0;
    while (true) {
        $sum += yield $sum;   // the value given to send() arrives here
    }
}

$running = total();
$running->current();

foreach ([5, 10, 27] as $n) {
    echo "added $n, total ", $running->send($n), "\\n";
}
`)],
    ] },
    { for: 'public function __invoke', variants: [
        ['Functions as values', php(`
$steps = [trim(...), strrev(...), ucfirst(...)];

$value = "  php  ";
foreach ($steps as $step) {
    $value = $step($value);
    var_dump($value);
}
`)],
        ['A method that keeps its object', php(`
class Counter {
    private int $count = 0;
    public function add(): int { return ++$this->count; }
}

$counter = new Counter();
$add = $counter->add(...);

$add();
$add();
echo $add(), "\\n";

var_dump((new ReflectionFunction($add))->getName());
`)],
    ] },
    { for: 'echo "Hello World!";', variants: [
        ['Variables in strings', php(`
$name = "World";   // put your name here

echo "Hello $name!\\n";   // double quotes
echo 'Hello $name!\\n';   // single quotes: spot the difference
`)],
        ['A loop', php(`
for ($i = 1; $i <= 5; $i++) {
    echo str_repeat(" ", 5 - $i), str_repeat("*", 2 * $i - 1), "\\n";
}
`)],
    ] },
    { for: "<?php echo '<p>Hello World</p>'; ?>", variants: [
        ['Build a list', `<ul>
<?php foreach (['PHP', 'HTML', 'CSS'] as $i => $skill): ?>
    <li><?= $i + 1 ?>. <?= $skill ?></li>
<?php endforeach; ?>
</ul>
`],
        ['Escape user input', `<?php $comment = '<script>alert("hi")</script>'; ?>
<p>Unsafe: <?= $comment ?></p>
<p>Safe: <?= htmlspecialchars($comment) ?></p>
`],
    ] },
    { for: 'phpinfo();', variants: [
        ['Ask one thing at a time', php(`
echo "Version:  ", PHP_VERSION, "\\n";
echo "OS:       ", PHP_OS, "\\n";
echo "SAPI:     ", php_sapi_name(), "\\n";
echo "Int size: ", PHP_INT_SIZE * 8, " bits\\n";
echo "Max int:  ", PHP_INT_MAX, "\\n";
`)],
        ['Loaded extensions', php(`
$extensions = get_loaded_extensions();
natcasesort($extensions);
echo count($extensions), " extensions:\\n", implode(", ", $extensions), "\\n";
`)],
    ] },
    { for: 'public readonly int $timeout = 30;', variants: [
        ['Try to change it', php(`
class Config {
    public readonly int $timeout = 30;
}

$config = new Config();
try {
    $config->timeout = 60;
} catch (Error $e) {
    echo get_class($e), ": ", $e->getMessage(), "\\n";
}
`)],
        ['Readonly, but the object inside?', php(`
class Basket {
    public function __construct(public readonly ArrayObject $items = new ArrayObject()) {}
}

$basket = new Basket();
$basket->items[] = 'apple';   // allowed?
var_dump(count($basket->items));
`)],
    ] },
    { for: '$map[$obj] = &$count;', variants: [
        ['Entries vanish with their object', php(`
$cache = new WeakMap();
$user = new stdClass();
$cache[$user] = 'expensive result';

echo count($cache), "\\n";
unset($user);             // the last reference to the key
echo count($cache), "\\n";
`)],
        ['References in plain arrays', php(`
$prices = [10, 20, 30];

foreach ($prices as &$price) {
    $price *= 2;
}
// unset($price);        // the classic bug: run, then uncomment

foreach ($prices as $price) {}

print_r($prices);
`)],
    ] },
    { for: 'public function __debugInfo(): array', variants: [
        ['All cases', php(`
enum Suit: string {
    case Hearts = 'H';
    case Spades = 'S';

    public function colour(): string {
        return match ($this) {
            self::Hearts => 'red',
            self::Spades => 'black',
        };
    }
}

foreach (Suit::cases() as $suit) {
    echo "$suit->name ($suit->value) is {$suit->colour()}\\n";
}
`)],
        ['From a value', php(`
enum Suit: string {
    case Hearts = 'H';
    case Spades = 'S';
}

var_dump(Suit::from('S'));
var_dump(Suit::tryFrom('X'));
var_dump(Suit::from('X'));   // and without "try"?
`)],
    ] },
    { for: 'interface HasVersion', variants: [
        ['Catch a typo', php(`
class Animal {
    public function makeSound(): string { return "..."; }
}

class Dog extends Animal {
    #[\\Override]
    public function makeSound(): string { return "Woof"; }   // rename to makeSund
}

echo (new Dog())->makeSound(), "\\n";
`)],
        ['self or static', php(`
class Base {
    const NAME = 'Base';
    public function names(): array { return [self::NAME, static::NAME]; }
}

class Child extends Base {
    const NAME = 'Child';
}

print_r((new Child())->names());
`)],
    ] },
    { for: '$addOne = add(1, ?);', variants: [
        ['Partials with array_map', php(`
$names = ['ada', 'grace', 'linus'];

print_r(array_map(ucfirst(...), $names));
print_r(array_map(str_pad(?, 10, '.'), $names));
`)],
        ['Choose which argument waits', php(`
$half  = intdiv(?, 2);
$share = intdiv(100, ?);

echo $half(100), "\\n";
echo $share(3), "\\n";
`)],
    ] },
    { for: 'const CONFIG = new stdClass();', variants: [
        ['Constant, but not frozen', php(`
const SETTINGS = new stdClass();

SETTINGS->hits = 0;
function hit() { SETTINGS->hits++; }

hit();
hit();
var_dump(SETTINGS);
`)],
        ['Objects are handles', php(`
function renameUser(object $user) { $user->name = 'changed'; }
function renameCopy(array $user) { $user['name'] = 'changed'; }

$object = (object) ['name' => 'original'];
$array  = ['name' => 'original'];

renameUser($object);
renameCopy($array);

echo $object->name, " / ", $array['name'], "\\n";
`)],
    ] },
    { for: "pack('l>', 1)", variants: [
        ['Bytes of your name', php(`
$text = "PHP";   // try "Dūdiņš"

echo strlen($text), " bytes, ", mb_strlen($text), " characters\\n";
print_r(unpack('C*', $text));
echo bin2hex($text), "\\n";
`)],
        ['A tiny binary record', php(`
$record = pack('nNa5', 1, 2026, 'hello');

echo strlen($record), " bytes: ", bin2hex($record), "\\n";
print_r(unpack('nid/Nyear/a5word', $record));
`)],
    ] },
    { for: '// If $a_bool is a string, print it out', variants: [
        ['Comparison puzzles', php(`
var_dump(0 == "foo");
var_dump("1" == "01");
var_dump("10" == "1e1");
var_dump(100 == "1e2");
var_dump(null == false);
var_dump(0.1 + 0.2 == 0.3);   // then try ===, and round()
`)],
        ['Type juggling', php(`
var_dump("5" + "5");
var_dump("5" . "5");
var_dump(7 / 2);
var_dump(intdiv(7, 2));
var_dump(PHP_INT_MAX + 1);
var_dump((bool) "0", (bool) "0.0");
`)],
        ['Strict types', php(`
declare(strict_types=1);   // remove this line and run again

function double(int $n): int { return $n * 2; }

var_dump(double("21"));
`)],
    ] },
    { for: "echo \"Hi, I'm a PHP script!\";", variants: [
        ['The server decides', `<!DOCTYPE html>
<body>
    <?php
    $hour = (int) date('G');
    $greeting = match (true) {
        $hour < 4 => 'Good night',
        $hour < 12 => 'Good morning',
        $hour < 17 => 'Good day',
        default => 'Good evening',
    };
    ?>
    <h1><?= $greeting ?>!</h1>
    <p>Generated <?= date('Y-m-d H:i:s T') ?></p>
</body>
`],
        ['A multiplication table', `<table>
<?php
for ($row = 1; $row <= 5; $row++) {
    echo "  <tr>";
    for ($col = 1; $col <= 5; $col++) echo "<td>", $row * $col, "</td>";
    echo "</tr>\\n";
}
?>
</table>
`],
    ] },
];

export const examplesFor = (code) => EXAMPLES.find((entry) => code.includes(entry.for))?.variants ?? [];
