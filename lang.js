(function () {
  /* ========== الفوتر الموحّد (يظهر بكل الصفحات) ========== */
  /* عدّلي أي رقم أو رابط هون، ويتغير بكل الصفحات */
  var FOOTER_HTML = `
    <div class="footer-brand">
      <span class="logo-ar">مساحة</span>
      <span class="logo-en">MASAHA</span>
      <p data-en="Together, we make a more beautiful impact." data-ar="معاً.. نصنع أثراً أجمل">معاً.. نصنع أثراً أجمل</p>
    </div>

    <div class="footer-col">
      <h4 data-en="Quick Links" data-ar="روابط سريعة">روابط سريعة</h4>
      <a href="index.html" data-en="Home" data-ar="الرئيسية">الرئيسية</a>
      <a href="about.html" data-en="About Us" data-ar="عن مساحة">عن مساحة</a>
      <a href="workshops.html" data-en="Workshops" data-ar="الورشات والفعاليات">الورشات والفعاليات</a>
      <a href="opportunities.html" data-en="Opportunities" data-ar="الفرص">الفرص</a>
      <a href="paths.html" data-en="Learning Paths" data-ar="المسارات التعليمية">المسارات التعليمية</a>
      <a href="discover.html" data-en="Discover" data-ar="اكتشفي مساحتك">اكتشفي مساحتك</a>
      <a href="members.html" data-en="Community" data-ar="مجتمع مساحة">مجتمع مساحة</a>
      <a href="learning.html" data-en="Learning Space" data-ar="مساحة التعلم">مساحة التعلم</a>
      <a href="contact.html" data-en="Contact" data-ar="تواصلي معنا">تواصلي معنا</a>
    </div>

    <div class="footer-col">
      <h4 data-en="Follow Us" data-ar="تابعينا">تابعينا</h4>
      <div class="socials">
        <a href="https://www.instagram.com/masaha.2/" target="_blank" rel="noopener" aria-label="Instagram">📷</a>
        <a href="https://wa.me/962776372035" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a>
      </div>
      <p style="font-size: 13px; opacity: .85; margin-top: 10px;"><bdi dir="ltr">@masaha.2</bdi></p>
      <p style="font-size: 13px; opacity: .85;"><bdi dir="ltr">+962 77 637 2035</bdi></p>
      <p style="font-size: 13px; opacity: .85; margin-top: 6px;" data-en="Founded by: Rawah Al-Zaitoni" data-ar="تأسست بواسطة: روعة الزيتوني">تأسست بواسطة: روعة الزيتوني</p>
    </div>

    <div class="copyright" data-en="© 2026 Masaha. All rights reserved." data-ar="© 2026 مساحة. جميع الحقوق محفوظة.">© 2026 مساحة. جميع الحقوق محفوظة.</div>
  `;

  var footer = document.querySelector("footer.footer");
  if (footer) footer.innerHTML = FOOTER_HTML;

  /* ========== تبديل اللغة عربي / English ========== */
  var btn = document.getElementById("langBtn");
  if (!btn) return;

  function apply(lang) {
    var isEn = lang === "en";
    document.documentElement.lang = isEn ? "en" : "ar";
    document.documentElement.dir = isEn ? "ltr" : "rtl";

    document.querySelectorAll("[data-en][data-ar]").forEach(function (el) {
      if (el.children.length === 0) {
        el.textContent = isEn ? el.dataset.en : el.dataset.ar;
      }
    });

    btn.textContent = isEn ? "عربي" : "EN";
    localStorage.setItem("masaha-lang", lang);
  }

  btn.addEventListener("click", function () {
    var current = localStorage.getItem("masaha-lang") === "en" ? "en" : "ar";
    apply(current === "en" ? "ar" : "en");
  });

  apply(localStorage.getItem("masaha-lang") || "ar");
})();