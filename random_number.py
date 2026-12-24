import random


def main():
    minimum = int(input("Minimum: "))
    maximum = int(input("Maximum: "))

    if minimum > maximum:
        minimum, maximum = maximum, minimum

    print(f"Random number: {random.randint(minimum, maximum)}")


if __name__ == "__main__":
    main()
