import { Plus, Save, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";

const fallbackCategories = ["Cà phê", "Trà", "Bánh", "Nước ép"];
const defaultImageUrl =
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop";
const defaultSizes = [
  { id: "s", label: "S", priceAdd: 0 },
  { id: "m", label: "M", priceAdd: 5000 },
  { id: "l", label: "L", priceAdd: 10000 }
];
const defaultOptionGroups = [
  { id: "milk", name: "Sữa", choices: ["Sữa đặc", "Sữa tươi", "Không sữa"] },
  { id: "sugar", name: "Đường", choices: ["Không đường", "Ít đường", "Bình thường", "Nhiều đường"] },
  { id: "ice", name: "Đá", choices: ["Không đá", "Ít đá", "Bình thường", "Thêm đá"] }
];

function createEmptyItem(categories) {
  return {
    name: "",
    category: categories[0],
    price: "",
    imageUrl: "",
    description: "",
    active: true,
    sizes: defaultSizes,
    optionGroups: defaultOptionGroups,
    recipes: []
  };
}

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString("vi-VN")}đ`;
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function uniqueCategories(categories) {
  const seen = new Set();
  return categories.filter((category) => {
    const key = normalizeText(category);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export function MenuForm({
  categories = [],
  ingredients = [],
  initialItem,
  saving = false,
  submitLabel = "Lưu món",
  onSubmit
}) {
  const categoryOptions = useMemo(
    () => uniqueCategories([...fallbackCategories, ...categories].filter(Boolean)),
    [categories]
  );
  const sourceItem = initialItem ?? createEmptyItem(categoryOptions);
  const [name, setName] = useState(sourceItem.name);
  const [category, setCategory] = useState(sourceItem.category || categoryOptions[0]);
  const [price, setPrice] = useState(String(sourceItem.price ?? ""));
  const [imageUrl, setImageUrl] = useState(sourceItem.imageUrl || "");
  const [description, setDescription] = useState(sourceItem.description ?? "");
  const [active, setActive] = useState(sourceItem.active);
  const [sizes, setSizes] = useState(sourceItem.sizes);
  const [newSize, setNewSize] = useState({ label: "", priceAdd: "" });
  const [attributeGroups, setAttributeGroups] = useState(sourceItem.optionGroups);
  const [newGroupName, setNewGroupName] = useState("");
  const [choiceDrafts, setChoiceDrafts] = useState({});
  const [recipes, setRecipes] = useState(sourceItem.recipes ?? []);
  const [recipeDraft, setRecipeDraft] = useState({
    ingredientId: ingredients[0]?.id ? String(ingredients[0].id) : "",
    quantity: ""
  });

  const ingredientById = useMemo(
    () => new Map(ingredients.map((ingredient) => [Number(ingredient.id), ingredient])),
    [ingredients]
  );

  function updateSize(sizeId, field, value) {
    setSizes((current) =>
      current.map((size) => (size.id === sizeId ? { ...size, [field]: value } : size))
    );
  }

  function addSize() {
    const label = newSize.label.trim();
    const priceAdd = String(newSize.priceAdd).trim();
    if (!label) {
      return;
    }

    setSizes((current) => [
      ...current,
      {
        id: `size-${Date.now()}`,
        label,
        priceAdd: priceAdd || "0"
      }
    ]);
    setNewSize({ label: "", priceAdd: "" });
  }

  function removeSize(sizeId) {
    setSizes((current) => current.filter((size) => size.id !== sizeId));
  }

  function addAttributeGroup() {
    const groupName = newGroupName.trim();
    if (!groupName) {
      return;
    }

    setAttributeGroups((current) => [
      ...current,
      {
        id: `group-${Date.now()}`,
        name: groupName,
        choices: []
      }
    ]);
    setNewGroupName("");
  }

  function removeAttributeGroup(groupId) {
    setAttributeGroups((current) => current.filter((group) => group.id !== groupId));
  }

  function updateChoiceDraft(groupId, value) {
    setChoiceDrafts((current) => ({ ...current, [groupId]: value }));
  }

  function addChoice(groupId) {
    const value = choiceDrafts[groupId]?.trim();
    if (!value) {
      return;
    }

    setAttributeGroups((current) =>
      current.map((group) => {
        if (group.id !== groupId || group.choices.includes(value)) {
          return group;
        }

        return {
          ...group,
          choices: [...group.choices, value]
        };
      })
    );
    setChoiceDrafts((current) => ({ ...current, [groupId]: "" }));
  }

  function removeChoice(groupId, choice) {
    setAttributeGroups((current) =>
      current.map((group) =>
        group.id === groupId
          ? { ...group, choices: group.choices.filter((item) => item !== choice) }
          : group
      )
    );
  }

  function addRecipe() {
    const ingredientId = Number(recipeDraft.ingredientId);
    const quantity = String(recipeDraft.quantity).trim();

    if (!ingredientId || !quantity || recipes.some((recipe) => recipe.ingredientId === ingredientId)) {
      return;
    }

    const ingredient = ingredientById.get(ingredientId);
    if (!ingredient) {
      return;
    }

    setRecipes((current) => [
      ...current,
      {
        id: `recipe-${Date.now()}`,
        ingredientId,
        ingredientName: ingredient.name,
        unit: ingredient.unit,
        quantity
      }
    ]);
    setRecipeDraft((current) => ({ ...current, quantity: "" }));
  }

  function updateRecipe(recipeId, quantity) {
    setRecipes((current) =>
      current.map((recipe) => (recipe.id === recipeId ? { ...recipe, quantity } : recipe))
    );
  }

  function removeRecipe(recipeId) {
    setRecipes((current) => current.filter((recipe) => recipe.id !== recipeId));
  }

  function submitForm(event) {
    event.preventDefault();
    onSubmit({
      name,
      category,
      price,
      imageUrl,
      description,
      active,
      sizes,
      optionGroups: attributeGroups,
      recipes: recipes.map((recipe) => ({
        ingredientId: recipe.ingredientId,
        quantity: recipe.quantity
      }))
    });
  }

  return (
    <section className="product-form-layout">
      <form className="product-form" onSubmit={submitForm}>
        <div className="form-section">
          <h2>Thông tin món</h2>
          <div className="form-grid two-columns">
            <label>
              Tên món
              <input type="text" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>
              Danh mục
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categoryOptions.map((itemCategory) => (
                  <option key={itemCategory}>{itemCategory}</option>
                ))}
              </select>
            </label>
            <label>
              Giá gốc
              <input
                type="text"
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            </label>
            <label>
              Trạng thái
              <select value={active ? "active" : "inactive"} onChange={(event) => setActive(event.target.value === "active")}>
                <option value="active">Đang bán</option>
                <option value="inactive">Tạm ẩn</option>
              </select>
            </label>
          </div>
          <label>
            Link ảnh
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
            />
          </label>
          <label>
            Mô tả ngắn
            <textarea rows="3" value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
        </div>

        <div className="form-section">
          <div className="section-heading-row">
            <div>
              <h2>Kích cỡ</h2>
            </div>
          </div>

          <div className="size-create-row">
            <input
              type="text"
              value={newSize.label}
              onChange={(event) => setNewSize((current) => ({ ...current, label: event.target.value }))}
            />
            <input
              type="text"
              inputMode="numeric"
              value={newSize.priceAdd}
              onChange={(event) => setNewSize((current) => ({ ...current, priceAdd: event.target.value }))}
            />
            <button className="secondary-button" type="button" onClick={addSize}>
              <Plus size={18} />
              Thêm kích cỡ
            </button>
          </div>

          <div className="size-list">
            {sizes.map((size) => (
              <article className="size-row" key={size.id}>
                <label>
                  Tên kích cỡ
                  <input
                    type="text"
                    value={size.label}
                    onChange={(event) => updateSize(size.id, "label", event.target.value)}
                  />
                </label>
                <label>
                  Giá cộng thêm
                  <input
                    type="text"
                    inputMode="numeric"
                    value={size.priceAdd}
                    onChange={(event) => updateSize(size.id, "priceAdd", event.target.value)}
                  />
                </label>
                <button
                  className="icon-button"
                  type="button"
                  aria-label={`Xóa kích cỡ ${size.label}`}
                  onClick={() => removeSize(size.id)}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
          </div>
        </div>

        <div className="form-section">
          <div className="section-heading-row">
            <div>
              <h2>Thuộc tính tùy chọn</h2>
              <p>Tạo các nhóm tag để nhân viên chọn khi order món này.</p>
            </div>
          </div>

          <div className="attribute-create-row">
            <input
              type="text"
              value={newGroupName}
              onChange={(event) => setNewGroupName(event.target.value)}
            />
            <button className="secondary-button" type="button" onClick={addAttributeGroup}>
              <Plus size={18} />
              Thêm thuộc tính
            </button>
          </div>

          <div className="attribute-group-list">
            {attributeGroups.map((group) => (
              <article className="attribute-group-card" key={group.id}>
                <div className="attribute-group-header">
                  <h3>{group.name}</h3>
                  <button
                    className="icon-button"
                    type="button"
                    aria-label={`Xóa thuộc tính ${group.name}`}
                    onClick={() => removeAttributeGroup(group.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="attribute-choice-row">
                  <input
                    type="text"
                    value={choiceDrafts[group.id] ?? ""}
                    onChange={(event) => updateChoiceDraft(group.id, event.target.value)}
                  />
                  <button className="secondary-button" type="button" onClick={() => addChoice(group.id)}>
                    <Plus size={18} />
                    Thêm tag
                  </button>
                </div>

                <div className="tag-row">
                  {group.choices.length > 0 ? (
                    group.choices.map((choice) => (
                      <span className="editable-tag" key={choice}>
                        {choice}
                        <button
                          type="button"
                          aria-label={`Xóa tag ${choice}`}
                          onClick={() => removeChoice(group.id, choice)}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="empty-hint">Chưa có tag nào</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="form-section">
          <div className="section-heading-row">
            <div>
              <h2>Công thức nguyên liệu</h2>
              <p>Chọn nguyên liệu và số lượng cần dùng cho một món.</p>
            </div>
          </div>

          {ingredients.length > 0 ? (
            <>
              <div className="recipe-create-row">
                <select
                  value={recipeDraft.ingredientId}
                  onChange={(event) =>
                    setRecipeDraft((current) => ({ ...current, ingredientId: event.target.value }))
                  }
                >
                  {ingredients.map((ingredient) => (
                    <option key={ingredient.id} value={ingredient.id}>
                      {ingredient.name} ({ingredient.unit})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={recipeDraft.quantity}
                  onChange={(event) =>
                    setRecipeDraft((current) => ({ ...current, quantity: event.target.value }))
                  }
                />
                <button className="secondary-button" type="button" onClick={addRecipe}>
                  <Plus size={18} />
                  Thêm nguyên liệu
                </button>
              </div>

              <div className="recipe-list">
                {recipes.length > 0 ? (
                  recipes.map((recipe) => (
                    <article className="recipe-row" key={recipe.id}>
                      <div>
                        <strong>{recipe.ingredientName}</strong>
                        <span>{recipe.unit}</span>
                      </div>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={recipe.quantity}
                        onChange={(event) => updateRecipe(recipe.id, event.target.value)}
                      />
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Xóa nguyên liệu ${recipe.ingredientName}`}
                        onClick={() => removeRecipe(recipe.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </article>
                  ))
                ) : (
                  <span className="empty-hint">Chưa có nguyên liệu trong công thức.</span>
                )}
              </div>
            </>
          ) : (
            <div className="form-note">
              Chưa có nguyên liệu trong kho. Hãy thêm nguyên liệu ở trang Kho trước khi tạo công thức.
            </div>
          )}
        </div>

        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={saving}>
            <Save size={18} />
            {saving ? "Đang lưu" : submitLabel}
          </button>
        </div>
      </form>

      <aside className="product-preview">
        <img src={imageUrl || defaultImageUrl} alt="Xem trước món" />
        <div>
          <span className="soft-tag">Xem trước</span>
          <h2>{name || "Món chưa đặt tên"}</h2>
          <p>Giá gốc {formatPrice(price)}</p>
        </div>
        <div className="tag-row">
          {sizes.map((size) => (
            <span className="soft-tag" key={size.id}>
              {size.label} +{formatPrice(size.priceAdd)}
            </span>
          ))}
        </div>
        <div className="preview-attributes">
          {attributeGroups.map((group) => (
            <div key={group.id}>
              <strong>{group.name}</strong>
              <div className="tag-row">
                {group.choices.map((choice) => (
                  <span className="soft-tag" key={choice}>{choice}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        {recipes.length > 0 ? (
          <div className="preview-attributes">
            <div>
              <strong>Công thức</strong>
              <div className="tag-row">
                {recipes.map((recipe) => (
                  <span className="soft-tag" key={recipe.id}>
                    {recipe.ingredientName}: {recipe.quantity} {recipe.unit}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </aside>
    </section>
  );
}
