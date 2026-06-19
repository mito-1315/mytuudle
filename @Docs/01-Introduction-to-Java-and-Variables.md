# 📘 Introduction to Java + Variables & Data Types

> **Difficulty:** ⭐ Beginner
>
> **Prerequisites:** - Basic computer knowledge
>
> **After completing this lesson, you will be able to:** - Understand
> what Java is and how it works. - Declare and use variables. - Choose
> appropriate data types. - Solve beginner Java programming problems.

------------------------------------------------------------------------

# 1. Why Do We Need This?

Computers only understand data. To perform calculations, store names,
print messages, or make decisions, a program must store information
somewhere.

A **variable** is like a labeled box that stores data.

### Real-Life Analogy

Imagine your kitchen.

    +-----------+
    | Sugar     |
    +-----------+

    +-----------+
    | Rice      |
    +-----------+

    +-----------+
    | Salt      |
    +-----------+

Each container has a **name** and stores a **specific type** of item.

Variables work the same way.

------------------------------------------------------------------------

# 2. Understanding the Core Idea

## What is Java?

Java is an object-oriented programming language created with the idea:

> **Write Once, Run Anywhere (WORA).**

Java code is compiled into **bytecode**, which is executed by the **JVM
(Java Virtual Machine)**.

### JDK vs JRE vs JVM

    JDK
     ├── JRE
     │    └── JVM

-   JDK → Used to develop Java programs.
-   JRE → Used to run Java programs.
-   JVM → Executes bytecode.

------------------------------------------------------------------------

# 3. Visual Representation

    Java Source (.java)

            |

         javac

            |

    Bytecode (.class)

            |

           JVM

            |

    Operating System

------------------------------------------------------------------------

# 4. Syntax

``` java
int age = 20;
```

  Part   Meaning
  ------ ---------------------
  int    Data type
  age    Variable name
  =      Assignment operator
  20     Value

------------------------------------------------------------------------

# 5. Basic Example

``` java
public class Main {
    public static void main(String[] args) {
        int age = 20;
        String name = "Mithesh";

        System.out.println(name);
        System.out.println(age);
    }
}
```

### Output

    Mithesh
    20

### Explanation

-   `int` stores whole numbers.
-   `String` stores text.
-   `System.out.println()` prints output.

------------------------------------------------------------------------

# 6. Dry Run

    Program Starts

    ↓

    age created

    ↓

    20 stored

    ↓

    name created

    ↓

    "Mithesh" stored

    ↓

    Print name

    ↓

    Print age

    ↓

    Program Ends

------------------------------------------------------------------------

# 7. How It Works Internally

    Memory

    +----------------+
    age -> 20
    +----------------+

    +----------------+
    name -> reference
    +----------------+

    Heap

    "Mithesh"

Primitive variables store values directly.

Objects like `String` are stored on the heap, while the variable stores
a reference.

------------------------------------------------------------------------

# 8. Logical Thinking

Question:

Store a student's age.

Thinking:

    Need storage

    ↓

    Age is whole number

    ↓

    Choose int

    ↓

    Declare variable

    ↓

    Store value

------------------------------------------------------------------------

# 9. Common Patterns

Variables appear in:

-   Input
-   Calculations
-   Loops
-   Arrays
-   Functions
-   Classes
-   Objects

------------------------------------------------------------------------

# 10. Common Mistakes

❌ Using before initialization

``` java
int age;
System.out.println(age);
```

❌ Wrong data type

``` java
int pi = 3.14;
```

❌ Invalid variable name

``` java
int 2age = 10;
```

------------------------------------------------------------------------

# 11. Interview Tips

-   Know primitive data types.
-   Know default sizes.
-   Understand type casting.
-   Follow naming conventions.

------------------------------------------------------------------------

# 12. Time & Space Complexity

Variable declaration:

  Operation          Time
  ------------------ ------
  Declare variable   O(1)
  Assign value       O(1)
  Read value         O(1)

------------------------------------------------------------------------

# 13. Variations

    Primitive
    |
    +-- byte
    +-- short
    +-- int
    +-- long
    +-- float
    +-- double
    +-- char
    +-- boolean

    Reference
    |
    +-- String
    +-- Arrays
    +-- Objects

------------------------------------------------------------------------

# 14. Practice Problems

## Easy

1.  Declare variables for your name, age, and CGPA and print them.
2.  Swap two numbers using a third variable.

## Medium

3.  Calculate Simple Interest using variables.
4.  Convert Celsius to Fahrenheit.

## Hard

5.  Determine the largest among three numbers without using built-in
    methods.

------------------------------------------------------------------------

# 15. Challenge Yourself

Create a student profile program that stores:

-   Name
-   Roll Number
-   Department
-   CGPA

Print the details using meaningful variable names.

------------------------------------------------------------------------

# 16. Summary

-   ✔ Java is platform independent.
-   ✔ Variables store data.
-   ✔ Data types decide what data can be stored.
-   ✔ Primitive types store values.
-   ✔ Reference types store references.

------------------------------------------------------------------------

# 17. Cheat Sheet

    Variable

    Data Type + Name + Value

    Example

    int age = 20;

    String name = "Alex";

    Primitive

    byte short int long
    float double
    char boolean

    Reference

    String
    Array
    Objects

------------------------------------------------------------------------

# 18. What's Next?

➡ Operators

➡ Input using Scanner

➡ Type Casting

➡ Decision Making (if-else)

## Reference Links

-   Oracle Java Documentation: https://docs.oracle.com/javase/tutorial/
-   W3Schools Java: https://www.w3schools.com/java/
-   GeeksforGeeks Java: https://www.geeksforgeeks.org/java/
-   Bro Code Java Playlist (YouTube)
-   Telusko Java Playlist (YouTube)
