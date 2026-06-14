import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function upsertDemoUser(user) {
  const passwordHash = await bcrypt.hash("123456", 10);
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ username: user.username }, { email: user.email }]
    }
  });

  if (existingUser) {
    return prisma.user.update({
      where: { id: existingUser.id },
      data: {
        ...user,
        passwordHash,
        isActive: true
      }
    });
  }

  return prisma.user.create({
    data: {
      ...user,
      passwordHash,
      isActive: true
    }
  });
}

async function main() {
  await upsertDemoUser({
    username: "admin1",
    fullName: "Quản trị viên",
    email: "admin1@cafe.local",
    role: "ADMIN",
    isSystemOwner: true
  });

  await upsertDemoUser({
    username: "staff1",
    fullName: "Nhân viên 1",
    email: "staff1@cafe.local",
    role: "STAFF",
    isSystemOwner: false
  });

  await upsertDemoUser({
    username: "staff2",
    fullName: "Nhân viên 2",
    email: "staff2@cafe.local",
    role: "STAFF",
    isSystemOwner: false
  });

  const categories = ["Cà phê", "Trà", "Bánh"];
  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  const coffeeCategory = await prisma.category.findUnique({ where: { name: "Cà phê" } });
  const teaCategory = await prisma.category.findUnique({ where: { name: "Trà" } });

  const tables = [
    { name: "Bàn 01", seats: 2, room: "Tầng 1", status: "EMPTY", isActive: true },
    { name: "Bàn 02", seats: 4, room: "Tầng 1", status: "OCCUPIED", isActive: true },
    { name: "Bàn 03", seats: 6, room: "Tầng 2", status: "RESERVED", isActive: true },
    { name: "Bàn 04", seats: 2, room: "Sân vườn", status: "EMPTY", isActive: true },
    { name: "Bàn VIP 01", seats: 8, room: "Phòng VIP", status: "RESERVED", isActive: true }
  ];

  for (const table of tables) {
    await prisma.cafeTable.upsert({
      where: { name: table.name },
      update: table,
      create: table
    });
  }

  const products = [
    {
      name: "Cà phê sữa đá",
      price: 32000,
      categoryId: coffeeCategory?.id,
      imageUrl: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=900&auto=format&fit=crop",
      sizes: [
        { label: "S", priceAdd: 0 },
        { label: "M", priceAdd: 5000 },
        { label: "L", priceAdd: 10000 }
      ],
      optionGroups: [
        { name: "Sữa", choices: ["Sữa đặc", "Sữa tươi", "Không sữa"] },
        { name: "Đường", choices: ["Không đường", "Ít đường", "Bình thường", "Nhiều đường"] },
        { name: "Đá", choices: ["Không đá", "Ít đá", "Bình thường", "Thêm đá"] }
      ]
    },
    {
      name: "Bạc xỉu",
      price: 35000,
      categoryId: coffeeCategory?.id,
      imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=900&auto=format&fit=crop",
      sizes: [
        { label: "M", priceAdd: 0 },
        { label: "L", priceAdd: 7000 }
      ],
      optionGroups: [
        { name: "Sữa", choices: ["Sữa đặc", "Sữa tươi"] },
        { name: "Đường", choices: ["Ít đường", "Bình thường"] }
      ]
    },
    {
      name: "Trà đào cam sả",
      price: 45000,
      categoryId: teaCategory?.id,
      imageUrl: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=900&auto=format&fit=crop",
      sizes: [
        { label: "M", priceAdd: 0 },
        { label: "L", priceAdd: 8000 }
      ],
      optionGroups: [
        { name: "Topping", choices: ["Thêm đào", "Thêm cam"] },
        { name: "Đường", choices: ["Không đường", "Ít đường", "Bình thường"] },
        { name: "Đá", choices: ["Không đá", "Ít đá", "Bình thường"] }
      ]
    }
  ];

  for (const product of products) {
    const item = await prisma.menuItem.upsert({
      where: { name: product.name },
      update: {
        name: product.name,
        price: product.price,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
        isActive: true
      },
      create: {
        name: product.name,
        price: product.price,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
        isActive: true
      }
    });

    await prisma.productOptionChoice.deleteMany({
      where: { group: { productId: item.id } }
    });
    await prisma.productOptionGroup.deleteMany({ where: { productId: item.id } });
    await prisma.productSize.deleteMany({ where: { productId: item.id } });

    await prisma.productSize.createMany({
      data: product.sizes.map((size, index) => ({
        productId: item.id,
        label: size.label,
        priceAdd: size.priceAdd,
        sortOrder: index
      }))
    });

    for (const [groupIndex, group] of product.optionGroups.entries()) {
      await prisma.productOptionGroup.create({
        data: {
          productId: item.id,
          name: group.name,
          sortOrder: groupIndex,
          choices: {
            create: group.choices.map((choice, choiceIndex) => ({
              name: choice,
              sortOrder: choiceIndex
            }))
          }
        }
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
