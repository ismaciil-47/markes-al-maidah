import argon2 from "argon2";
import { prisma } from "../src/libs/prisma.js";
import { Role } from "../src/generated/prisma/enums.js";
async function main() {
    const hashedPassword = await argon2.hash("12345678");
    // Admin User
    await prisma.user.upsert({
        where: {
            email: "admin@gmail.com",
        },
        update: {},
        create: {
            fullName: "Admin User",
            email: "admin@gmail.com",
            phone: "252634000001",
            password: hashedPassword,
            role: Role.ADMIN,
            isActive: true,
            isLogged: false,
            isEmailVerify: true,
            isPhoneVerify: true,
            image: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
        },
    });
    // Teacher User
    await prisma.user.upsert({
        where: {
            email: "teacher@gmail.com",
        },
        update: {},
        create: {
            fullName: "Teacher User",
            email: "teacher@gmail.com",
            phone: "252634000002",
            password: hashedPassword,
            role: Role.TEACHER,
            isActive: true,
            isLogged: false,
            isEmailVerify: true,
            isPhoneVerify: true,
            image: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
        },
    });
    // Parent User
    await prisma.user.upsert({
        where: {
            email: "parent@gmail.com",
        },
        update: {},
        create: {
            fullName: "Parent User",
            email: "parent@gmail.com",
            phone: "252634000003",
            password: hashedPassword,
            role: Role.PARENT,
            isActive: true,
            isLogged: false,
            isEmailVerify: true,
            isPhoneVerify: true,
            image: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
        },
    });
    // Student User
    await prisma.user.upsert({
        where: {
            email: "student@gmail.com",
        },
        update: {},
        create: {
            fullName: "Student User",
            email: "student@gmail.com",
            phone: "252634000004",
            password: hashedPassword,
            role: Role.STUDENT,
            isActive: true,
            isLogged: false,
            isEmailVerify: true,
            isPhoneVerify: true,
            image: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
        },
    });
    console.log("✅ Seed completed successfully");
}
main()
    .catch((error) => {
    console.error(error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map