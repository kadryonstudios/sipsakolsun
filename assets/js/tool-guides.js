(() => {
  const guides = {
    "kb-kucultucu": {
      title: "Fotoğraf KB Küçültücü",
      intro: "Başvuru formları, ilan siteleri ve e-posta ekleri çoğu zaman görsel için bir dosya boyutu sınırı koyar. Fotoğraf KB Küçültücü, görseli yeniden kodlayıp dosya boyutunu seçtiğiniz sınırın altına indirmeye yardımcı olur. Piksel ölçülerini değiştirmeden yalnızca sıkıştırma düzeyini ayarlamak, görüntünün kadrajını korumak isteyenler için kullanışlıdır.",
      more: "Dosya boyutu ile görüntü kalitesi arasında denge vardır: JPEG sıkıştırması arttıkça ayrıntılar yumuşayabilir; şeffaf arka plan gereken görsellerde PNG daha uygun olabilir. Başvuru kurumunun belirttiği piksel ölçüsü, dosya biçimi ve üst sınırı ayrıca kontrol edin. Aracın ürettiği çıktıyı büyütüp inceleyin; çok küçük dosya boyutu her zaman daha iyi sonuç demek değildir.",
      steps: ["Fotoğrafı cihazınızdan seçin.", "İstenen en yüksek dosya boyutunu KB cinsinden girin veya hazır değeri seçin.", "Önizlemede görünümü kontrol edip küçültülmüş dosyayı indirin."],
      faqs: [
        ["Fotoğrafı tam olarak 100 KB yapabilir miyim?", "Hedef alanına 100 KB yazabilirsiniz; çıktı boyutu bu sınırın altında tutulmaya çalışılır. Sonucu ve başvuru koşullarını indirmeden önce kontrol edin."],
        ["Sıkıştırma fotoğrafın piksel ölçüsünü değiştirir mi?", "Bu araç dosya boyutunu düşürmeye odaklanır. Piksel genişliği ve yüksekliği değiştirmek için Fotoğraf Boyutlandırıcıyı kullanın."],
        ["Küçültülen fotoğraf sunucuya yükleniyor mu?", "Hayır. Dosya tarayıcı belleğinde işlenir ve araca ait işlem için sunucuya gönderilmez."]
      ]
    },
    "kimlik-pdf": {
      title: "Önlü-Arkalı Kimlik PDF",
      intro: "Bir kurum iki yüzlü kimlik veya ehliyet görüntüsünü tek sayfalık belge olarak istediğinde, iki ayrı görseli düzgün hizalamak zahmetli olabilir. Bu araç ön ve arka yüzü tek A4 PDF sayfasında bir araya getirir; çıktı, e-posta ile gönderme veya çevrimiçi başvuruya ekleme için hazır olur.",
      more: "Kimlik görüntüleri hassas kişisel bilgi içerir. Görüntüyü seçmeden önce çevrenizdeki kişilerin göremeyeceğinden emin olun ve başvuruda istenen yüzleri kullanın. PDF oluşturulduktan sonra metin, numara, fotoğraf ve kenarların okunaklı olup olmadığını yakınlaştırarak kontrol edin. Bu araç resmi kurumun yerine geçmez; sayfa ölçüsü veya dosya boyutu şartı varsa başvuru yönergesini esas alın.",
      steps: ["Kimliğin ön yüzünü seçin.", "Arka yüz görselini ekleyin ve yönünü kontrol edin.", "A4 önizlemesini inceleyip PDF dosyasını indirin."],
      faqs: [
        ["Kimlik fotoğraflarım çevrimiçi bir yere gönderilir mi?", "Hayır. Görseller PDF oluşturulurken cihazınızdaki tarayıcıda işlenir; site sunucusuna yüklenmez."],
        ["Çıktı resmi olarak onaylı belge sayılır mı?", "Hayır. Araç yalnızca görselleri PDF sayfasında düzenler. Kurumun kabul ettiği belge ve tasdik koşullarını ayrıca kontrol edin."],
        ["Görüntü bulanık çıkarsa ne yapmalıyım?", "Daha net, iyi aydınlatılmış ve kenarları kesilmemiş kaynak fotoğrafları kullanıp PDF önizlemesini tekrar kontrol edin."]
      ]
    },
    "format-donusturucu": {
      title: "Görsel Format Dönüştürücü",
      intro: "Bir görseli her uygulama aynı biçimde açmaz. WebP web sayfalarında küçük dosya boyutuyla öne çıkarken PNG şeffaflığı korur; JPEG ise fotoğraf ve paylaşım için sık kullanılan bir seçenektir. Dönüştürücü, desteklenen görselleri yeni bir dosya türünde dışa aktararak bu uyumsuzlukları gidermeyi kolaylaştırır.",
      more: "Biçim değiştirmek kayıpsız kalite garantisi vermez. JPEG ve WebP gibi kayıplı biçimlerde dışa aktarma ayarı görüntü ayrıntılarını etkileyebilir; JPEG şeffaflığı korumaz ve saydam alanlar düz renge dönüşebilir. Dönüştürmeden önce orijinal dosyanın bir kopyasını saklayın. HEIC veya SVG gibi kaynakların açılması tarayıcı desteğine bağlı olabilir.",
      steps: ["Dönüştürülecek bir veya daha fazla görsel seçin.", "Çıktı biçimini belirleyin; gerekiyorsa kalite ayarını yapın.", "Önizlemeyi ve dosya uzantısını kontrol edip çıktıyı indirin."],
      faqs: [
        ["PNG'yi JPG'ye çevirince şeffaflık kalır mı?", "Hayır. JPEG şeffaf piksel desteklemez; saydam alanlar düz bir arka planla dışa aktarılır."],
        ["WebP her yerde açılır mı?", "Güncel tarayıcıların çoğu WebP'yi açar; eski programlarla paylaşacaksanız JPG veya PNG daha uyumlu olabilir."],
        ["Birden fazla dosyayı dönüştürebilir miyim?", "Arayüzün desteklediği toplu seçimle birkaç dosyayı birlikte işleyebilirsiniz; indirdiğiniz her çıktının içeriğini kontrol edin."]
      ]
    },
    "boyutlandirici": {
      title: "Fotoğraf Boyutlandırıcı",
      intro: "Profil resmi, vesikalık veya sosyal medya görseli için belirli piksel ölçüleri istendiğinde fotoğrafı yeniden boyutlandırmak gerekir. Boyutlandırıcı, genişlik ve yükseklik değerlerini belirleyerek görseli istenen ölçülere göre yeniden örnekler. Böylece başka bir tasarım programı açmadan başvuru veya paylaşım için uygun kopya hazırlayabilirsiniz.",
      more: "Orijinal görselin en-boy oranı korunursa fotoğraf gerilmez; fakat hedef oran farklı olduğunda boşluk bırakma veya kırpma seçeneklerinden biri gerekir. Küçük bir görseli büyütmek yeni ayrıntı oluşturmaz ve bulanıklık belirginleşebilir. Kurumların biyometrik fotoğraf ölçüleri yalnızca pikselden ibaret olmayabilir; yüz konumu, arka plan ve güncellik gibi şartları da kontrol edin.",
      steps: ["Fotoğrafı seçin ve mevcut önizlemeyi inceleyin.", "İstenen genişlik ve yüksekliği girin; oranı koruma seçeneğini belirleyin.", "Sonucu kontrol edip yeni boyutlardaki kopyayı indirin."],
      faqs: [
        ["En-boy oranını korumak ne anlama gelir?", "Genişlik değişirken yükseklik aynı oranda ayarlanır; fotoğraf yatay veya dikey yönde esnetilmez."],
        ["Küçük görseli büyütünce kalite artar mı?", "Hayır. Yeniden örnekleme görüntüyü büyütür ancak kaynakta olmayan ayrıntıyı geri getiremez."],
        ["Bu araç resmi vesikalık standardını garanti eder mi?", "Hayır. Piksel ölçüsünü ayarlar; başvuracağınız kurumun kadraj, arka plan ve fotoğraf kurallarını ayrıca uygulayın."]
      ]
    },
    "pdf-birlestir": {
      title: "PDF Birleştirici",
      intro: "Farklı başvuru evrakları veya raporlar ayrı PDF dosyalarında durduğunda hepsini tek bir dosyada toplamak paylaşımı ve arşivlemeyi kolaylaştırır. PDF Birleştirici seçtiğiniz belgeleri tek bir çıktı hâline getirir. Dosyaları yükleme sırasını önceden düşünmek, sonradan sayfa düzeniyle uğraşmanızı önler.",
      more: "PDF'ler farklı sayfa boyutları, tarama çözünürlükleri ve parola koruması içerebilir. Birleştirme sonrasında sayfa sırasını ve okunaklılığı baştan sona gözden geçirin. Kaynak dosyaları silmeyin; gerekli olursa sıralamayı değiştirip yeni çıktı oluşturabilirsiniz. Parolalı veya bozuk bir dosya tarayıcı kitaplığı tarafından okunamayabilir.",
      steps: ["Birleştirilecek PDF belgelerini seçin.", "Listeyi istediğiniz sayfa sırasına göre düzenleyin.", "Birleştirilmiş PDF'yi oluşturun, açıp kontrol edin ve indirin."],
      faqs: [
        ["PDF'lerin sayfa sırasını değiştirebilir miyim?", "Arayüzde sunulan sıralama kontrollerini kullanarak birleştirmeden önce dosyaların sırasını ayarlayabilirsiniz."],
        ["Birleştirme PDF içeriğini sunucuya yollar mı?", "Hayır. PDF işleme tarayıcınızda yapılır; seçilen belgeler sunucuya yüklenmez."],
        ["Parolalı PDF neden eklenemiyor?", "Şifreli dosyalar işleme kütüphanesinin okuyamayacağı şekilde korunmuş olabilir. Dosyayı yalnızca açma yetkiniz varsa yerel olarak kilidini açıp tekrar deneyin."]
      ]
    },
    "pdf-bol": {
      title: "PDF Sayfa Ayırıcı",
      intro: "Çok sayfalı bir PDF'nin yalnızca birkaç sayfasını paylaşmanız gerektiğinde bütün dosyayı göndermek gereksiz olabilir. PDF Sayfa Ayırıcı, seçtiğiniz sayfaları ayrı bir çıktı olarak almanızı veya arayüzün sunduğu seçeneğe göre sayfaları ayrı dosyalara ayırmanızı sağlar. Bu, belgeyi daha küçük ve amaca uygun parçalara bölmeye yardımcı olur.",
      more: "İndirmeden önce sayfa numaralarını dikkatle kontrol edin; kapak ve ekler de sayfa sayımına dâhil olabilir. Kaynak belge taranmış görüntülerden oluşuyorsa yeni dosyada da metin seçilebilir olmayabilir. Sayfa ayırma işleminden sonra oluşan çıktı, asıl PDF'nin imza veya form özelliklerini korumayabilir; önemli bir belgeyse iki sürümü de saklayın.",
      steps: ["PDF dosyanızı seçin ve yüklenmesini bekleyin.", "Önizlemeden çıkarmak istediğiniz sayfaları işaretleyin.", "Seçilen sayfaları yeni PDF olarak veya desteklenen toplu biçimde indirin."],
      faqs: [
        ["Sayfaları tek bir yeni PDF'de toplayabilir miyim?", "Evet, arayüzdeki seçili sayfaları çıkarma seçeneği yeni PDF oluşturur."],
        ["Orijinal belgem değişir mi?", "Hayır. İşlem ayrı bir çıktı oluşturur; bilgisayarınızdaki kaynak dosya değiştirilmez."],
        ["PDF içindeki form ve imzalar aynen kalır mı?", "Her zaman değil. Sayfaları yeniden üretmek etkileşimli alanları veya dijital imza doğrulamasını etkileyebilir; resmi kullanımda çıktıyı kontrol edin."]
      ]
    },
    "qr-olusturucu": {
      title: "QR Kod Oluşturucu",
      intro: "QR kod, bir bağlantıyı, kablosuz ağ bilgisini veya kısa metni telefon kamerasıyla açılabilir hâle getirir. QR Kod Oluşturucu içeriği karekod desenine çevirir; afiş, menü, kartvizit ya da evdeki Wi-Fi bilgisi için indirilebilir bir görsel elde edersiniz. Kodun içeriği tarayan kişiye açık olacağı için paylaşım amacını düşünerek bilgi girin.",
      more: "Karekodun çalışması, kodlanan adresin veya metnin geçerliliğine bağlıdır. Basılı materyal hazırlıyorsanız kontrastı koruyun, kodu çok küçültmeyin ve baskıdan önce birkaç farklı telefonla tarayın. QR görseli kendi başına bağlantı sunucusu değildir; statik kodun içeriği sonradan değişmez. Sürekli güncellenecek bir hedef için düzenleyebildiğiniz bir web sayfasına bağlantı verin.",
      steps: ["QR kodda yer alacak bağlantı, yazı veya desteklenen bilgi türünü seçin.", "İçeriği girin ve varsa renk/biçim ayarını belirleyin.", "Kodu indirip farklı bir cihazla tarayarak doğrulayın."],
      faqs: [
        ["Oluşturduğum QR kodun süresi dolar mı?", "Statik QR kodun kendisi süreli değildir; kodun yönlendirdiği web adresi veya ağ çalıştığı sürece kullanılabilir."],
        ["Wi-Fi QR kodunu paylaşmak güvenli mi?", "Kodu tarayan herkes kodlanan ağ bilgilerine erişebilir. Yalnızca güvendiğiniz kişilerle paylaşın."],
        ["QR kod çevrimiçi bir servise mi bağlanıyor?", "Kod, girdiğiniz içeriği tarayıcıda görsele dönüştürür. İçerik olarak harici bir web adresi yazarsanız tarama o adrese gider."]
      ]
    },
    "iban-dogrula": {
      title: "IBAN Doğrulama ve Banka Bulucu",
      intro: "Para transferinden önce IBAN'daki bir karakter hatasını fark etmek, işlemin geri dönmesini önleyebilir. Araç, Türk IBAN biçimini ve kontrol basamaklarını matematiksel olarak inceler; desteklenen numaralarda banka kodunu da tanımlar. Bu kontrol, yazımın biçimsel olarak tutarlı olup olmadığını anlamaya yarar.",
      more: "Kontrol basamağının doğru olması hesabın aktif olduğunu, alıcının kimliğini veya hesap sahibinin adını doğrulamaz. Ödeme yapmadan önce IBAN'ı alıcıdan güvenilir bir kanalla teyit edin ve ekranda görünen isim/işlem bilgilerini bankanızın arayüzünde kontrol edin. IBAN kişisel finans verisi olabilir; herkese açık alanlarda paylaşmayın.",
      steps: ["IBAN'ı boşluklu veya boşluksuz biçimde alana yapıştırın.", "Doğrulama düğmesine basıp biçim ve kontrol sonucu mesajını okuyun.", "Transfer öncesinde numarayı ve alıcıyı bankanızdan ayrıca teyit edin."],
      faqs: [
        ["Geçerli sonucu para göndermek için yeterli mi?", "Hayır. Yalnızca IBAN biçimi ve kontrol basamakları denetlenir; hesap sahipliği veya hesabın aktifliği doğrulanmaz."],
        ["IBAN'ı boşluklu yazabilir miyim?", "Araç yaygın boşlukları temizleyerek biçimi kontrol eder; yine de kopyaladığınız numarayı gözle karşılaştırın."],
        ["Banka adı gösterilmesi bankayla bağlantı kurulduğu anlamına gelir mi?", "Hayır. Banka kodu yerel doğrulama mantığıyla eşleştirilir; banka sistemine sorgu gönderilmez."]
      ]
    },
    "sifre-olusturucu": {
      title: "Güçlü Şifre Oluşturucu",
      intro: "Tahmin edilmesi kolay parola kalıpları, farklı hesaplarda tekrar kullanım ve kısa uzunluk çevrimiçi hesapların güvenliğini zayıflatır. Şifre Oluşturucu, uzunluk ve karakter gruplarını seçerek yeni bir rastgele parola üretmenizi sağlar. Her hizmet için ayrı parola kullanmak, bir sitedeki sızıntının diğer hesapları etkilemesini sınırlar.",
      more: "Uzunluk arttıkça olası kombinasyon sayısı büyür; ancak güçlü parola üretmek tek başına hesabı korumaz. Parolayı kimseyle paylaşmayın, güvenli bir parola yöneticisinde saklayın ve mümkün olan hesaplarda çok aşamalı doğrulamayı açın. Üretilen parolayı panoya kopyaladıktan sonra ortak cihazlarda panoyu temizleyin. Bu araç mevcut parolalarınızı bilmez ve depolamaz.",
      steps: ["İhtiyacınıza uygun parola uzunluğunu seçin.", "Büyük/küçük harf, rakam ve özel karakter seçeneklerini belirleyin.", "Yeni parolayı üretin ve güvenli parola yöneticinize kaydedin."],
      faqs: [
        ["Üretilen parolalar sunucuya kaydedilir mi?", "Hayır. Parola tarayıcıdaki Web Crypto API ile cihazınızda üretilir; siteye gönderilmez veya kaydedilmez."],
        ["Daha uzun parola her zaman daha mı güvenlidir?", "Uzunluk önemli bir etkendir; benzersiz olması, güvenli saklanması ve hesaba ek doğrulama da gerekir."],
        ["Parolayı tekrar kullanabilir miyim?", "Önerilmez. Her hizmet için farklı parola oluşturun; bir hizmetteki ihlal diğer hesaplarınızı açığa çıkarmasın."],
        ["Ekrandaki tahmini kırılma süresi kesin midir?", "Hayır. Süre, varsayılan bir deneme hızına dayalı yaklaşık gösterimdir; gerçek saldırı koşullarını veya hesabın güvenliğini garanti etmez."]
      ]
    },
    "exif-temizleyici": {
      title: "EXIF ve Konum Verisi Temizleyici",
      intro: "Telefon ve fotoğraf makineleri görüntüye çekim zamanı, cihaz modeli ve kimi durumlarda GPS koordinatı gibi EXIF bilgileri ekleyebilir. Bu bilgiler fotoğrafı düzenlerken işe yarasa da herkese açık bir paylaşımda nerede ve ne zaman çekim yaptığınızı gösterebilir. EXIF Temizleyici görseli yeniden oluşturarak tarayıcının desteklediği gömülü metaverileri çıktıdan çıkarmaya çalışır.",
      more: "Temizlenmiş dosyayı paylaşmadan önce dosya özelliklerini kontrol edin ve sosyal platformların kendi yeniden işleme davranışlarını unutmayın. Yeniden kodlama biçim veya kaliteyi etkileyebilir; orijinal fotoğrafı ayrı saklayın. Bu araç yalnızca seçtiğiniz görsel üzerinde çalışır; EXIF bilgilerini ayrıca raporlamaz ve dosyanın her türlü gizli verisini temizlediği garantisini vermez.",
      steps: ["JPG, PNG veya desteklenen görseli seçin.", "Temizleme işlemi tamamlanınca önizleme ve dosya boyutunu karşılaştırın.", "Metaverisi azaltılmış kopyayı indirin; orijinali koruyun."],
      faqs: [
        ["EXIF bilgileri arasında konum bulunur mu?", "Bazı cihazlar konum izni açıksa GPS bilgisi ekleyebilir; her fotoğrafta konum bulunması şart değildir."],
        ["Temizleme orijinal fotoğrafı değiştirir mi?", "Hayır. Araç yeni bir çıktı oluşturur; kaynak dosya cihazınızda olduğu gibi kalır."],
        ["Tüm gizli veriler kesin olarak kaldırılır mı?", "Araç, tarayıcıda yeniden kodlanan görselden desteklenen metaverileri kaldırmayı hedefler; tüm dosya türleri ve veri alanları için mutlak garanti verilemez."]
      ]
    },
    "renk-paleti-cikarici": {
      title: "Renk Paleti Çıkarıcı",
      intro: "Bir görseldeki renkleri tasarımda yeniden kullanmak istediğinizde HEX veya RGB değerlerini göz kararı bulmak zor olabilir. Renk Paleti Çıkarıcı görsel piksellerini örnekleyerek baskın tonları listeler. Bu değerler web arayüzü, sunum veya illüstrasyon için renk paleti hazırlarken pratik bir başlangıç noktası verir.",
      more: "Çıkan palet, görselin tüm piksellerinin eksiksiz envanteri değildir; benzer renkler gruplanabilir ve ekranın renk ayarı sonucu olduğundan farklı gösterebilir. Renkleri tasarıma uyguladıktan sonra metin/arka plan kontrastını erişilebilirlik açısından ayrıca ölçün. Bir örneğe tıklayarak kopyaladığınız kodu CSS'te kullanabilir, ancak kendi marka paletinizle uyumunu da gözden geçirebilirsiniz.",
      steps: ["Renklerini incelemek istediğiniz görseli seçin.", "Palet oluşturulunca örnek renk kartlarını gözden geçirin.", "İstediğiniz HEX, RGB veya CSS değerine tıklayıp kopyalayın."],
      faqs: [
        ["Görsel sunucuya yükleniyor mu?", "Hayır. Piksel analizi Canvas üzerinde tarayıcınızda yapılır."],
        ["Neden her renk pikseli listelenmiyor?", "Araç baskın renkleri özetler; benzer pikselleri tek bir örnekte birleştirerek okunabilir bir palet sunar."],
        ["HEX ve RGB değerleri aynı rengi mi ifade eder?", "İkisi de aynı renk kanal değerini farklı biçimde gösterir; CSS projenizde desteklenen gösterimi kullanabilirsiniz."]
      ]
    },
    "json-csv-araci": {
      title: "JSON, CSV ve XML Aracı",
      intro: "Bir API yanıtındaki JSON'u okunur hâle getirmek veya satırlardan oluşan veriyi CSV olarak paylaşmak, biçimlendirme ve doğrulama gerektirir. Araç JSON metnini girintileyebilir ya da küçültebilir, nesne dizilerini CSV'ye çevirebilir ve XML yapısındaki sorunları tarayıcı üzerinden kontrol edebilir. Özellikle örnek veriyle çalışan geliştiriciler ve analistler için küçük bir yardımcıdır.",
      more: "Biçimlendirme içeriği daha okunur yapar; veri doğruluğunu ya da kaynağının güvenilirliğini kanıtlamaz. CSV sütunlarında virgül, tırnak ve satır sonu kuralları önemlidir; dosyayı elektronik tablo programında açtıktan sonra sütunları kontrol edin. Gerçek kullanıcı verisi veya erişim anahtarı içeren metinleri kopyalamadan önce ayıklayın. Büyük metinlerde tarayıcı belleği sınırlayıcı olabilir.",
      steps: ["İşlem sekmesini seçip JSON, CSV veya XML içeriğini alana yapıştırın.", "Biçimlendir, küçült, dönüştür veya doğrula işlemini çalıştırın.", "Çıktıdaki uyarıları kontrol edip kopyalayın ya da desteklenen dosyayı indirin."],
      faqs: [
        ["JSON biçimlendirme veriyi değiştirir mi?", "Biçimlendirme boşluk ve girintileri değiştirir; anlamlı değerleri dönüştürmemelidir. Önemli veride çıktıyı karşılaştırın."],
        ["CSV'de Türkçe karakterler bozulabilir mi?", "Dosyayı açtığınız programın karakter kodlaması tercihleri etkileyebilir. İndirdiğiniz çıktıyı hedef uygulamada doğrulayın."],
        ["Verilerim sunucuya gönderiliyor mu?", "Hayır. Metin işlemleri bu sayfada, tarayıcınızın içinde yapılır."]
      ]
    },
    "kodlama-cozucu": {
      title: "Base64, URL ve JWT Çözücü",
      intro: "Base64 ve URL kodlaması, metni aktarım için farklı bir gösterime dönüştürür; şifreleme değildir. JWT ise çoğunlukla kodlanmış bir başlık ve veri bölümü taşır. Bu araç bu içerikleri okunabilir biçimde incelemeye, metni kodlamaya veya çözmeye yarar; geliştirici hata ayıklarken kodlanmış değerin yapısını daha hızlı anlayabilir.",
      more: "JWT payload'ı çoğu zaman yalnızca Base64URL ile kodlanmıştır, gizli tutulmuş değildir. Token içine hassas bilgi koymayın ve gerçek erişim tokenlarını herkese açık çözücülere yapıştırmayın. Buradaki görüntüleme imzayı doğrulamaz, tokenın geçerli olduğunu veya güvenilir bir sunucudan geldiğini kanıtlamaz. Üretim ortamında güvenlik doğrulaması ayrı ve güvenilir sunucu tarafı kodla yapılmalıdır.",
      steps: ["Base64, URL veya JWT işlemi için ilgili sekmeyi seçin.", "İncelenecek metni girin ve çözme/kodlama düğmesini kullanın.", "Çıktıyı okuyun; JWT için imza doğrulaması yapılmadığını unutmayın."],
      faqs: [
        ["Base64 çözmek veriyi şifresiz hâle mi getirir?", "Base64 bir kodlama biçimidir, şifreleme değildir; çözülen içerik herkes tarafından okunabilir."],
        ["JWT sonucu imza kontrolü içeriyor mu?", "Hayır. Araç yalnızca header ve payload bölümlerini gösterir; imzayı doğrulamaz."],
        ["Erişim tokenımı araca yapıştırmam güvenli mi?", "Hassas tokenları paylaşmayın. İşlem yerel yapılsa da ekranınızın ve panonuzun gizliliğini koruyun."]
      ]
    },
    "safe-zone-onizleyici": {
      title: "TikTok ve Reels Safe Zone Önizleyici",
      intro: "Dikey video veya görselde başlık, ürün ya da altyazı ekranın kenarına çok yakınsa sosyal ağ arayüzü bu alanı kapatabilir. Safe Zone Önizleyici, içeriği 9:16 görünümde açıp tipik arayüz bölgelerini üstüne getirir. Böylece paylaşım öncesinde önemli öğelerin nerede kaldığını telefon boyutuna yakın bir çerçevede görebilirsiniz.",
      more: "Uygulamaların düğme ve açıklama yerleşimleri sürüme, dile ve cihaza göre değişebilir; önizleme kesin platform şablonu değildir. Kritik metinleri kenarlardan uzak ve merkezde tutun, son kontrolü gerçek uygulamada yapın. Dosyanız yalnızca önizleme için tarayıcıda açılır; bu araç videoyu sosyal ağa yüklemez ya da yayınlamaz.",
      steps: ["Görsel veya videoyu cihazınızdan seçin.", "TikTok/Reels görünümünü açıp katmanın opaklığını ayarlayın.", "Yazı ve önemli görsellerin kapalı alana girmediğini kontrol edin."],
      faqs: [
        ["Önizleme bütün cihazlarda birebir aynı mı?", "Hayır. Gerçek arayüz cihaz, uygulama sürümü ve içerik türüne göre değişebilir."],
        ["Video sosyal platforma yükleniyor mu?", "Hayır. Dosya bu sayfada yerel olarak önizlenir; platforma gönderilmez."],
        ["Güvenli alan için kesin piksel ölçüsü var mı?", "Platform arayüzleri değiştiği için tek ve kalıcı bir ölçü yoktur; önemli içeriği merkezde tutup gerçek cihazda sınayın."]
      ]
    },
    "yas-hesaplayici": {
      title: "Yaş ve Doğum Günü Hesaplayıcı",
      intro: "Yaşı yalnızca yıl olarak bilmek bazı durumlarda yeterli olmaz; yaş, ay ve gün hesabı ya da sıradaki doğum gününe kalan süre gerekebilir. Yaş Hesaplayıcı doğum tarihinden bu değerleri mevcut tarihe göre çıkarır. Tarih farklarını kendi takviminizle karşılaştırmak veya günlük bir hesaplama yapmak için kullanılabilir.",
      more: "Sonuç, cihazınızın tarih ve saat ayarına ve güncel tarihe bağlıdır. Zaman dilimi veya günün hangi saatinde hesap yaptığınız özellikle gece yarısına yakın sonuçları etkileyebilir. Resmi yaş tespiti için kimlikte kayıtlı doğum tarihi ve ilgili kurumun kuralı esas alınmalıdır; bu araç hukuki ya da tıbbi değerlendirme yerine geçmez.",
      steps: ["Doğum tarihinizi tarih alanından seçin.", "Hesapla düğmesine basarak yıl/ay/gün sonucunu görüntüleyin.", "Doğum gününe kalan süreyi okuyun; resmi işlemde bilgiyi ayrıca teyit edin."],
      faqs: [
        ["Doğum tarihim kaydedilir mi?", "Hayır. Hesaplama tarayıcıda gerçekleşir ve tarih sunucuya gönderilmez."],
        ["29 Şubat doğumluların yaşı nasıl hesaplanır?", "Yaş hesabı takvim tarihleri arasındaki farkı kullanır. Artık yıl doğum günü yorumları kuruma veya kişisel tercihe göre farklılaşabilir."],
        ["Burç sonucu resmi bir bilgi midir?", "Hayır. Burç yalnızca eğlence amaçlı tarih aralığı eşleştirmesidir."]
      ]
    },
    "birim-donusturucu": {
      title: "Veri, Hız ve Tasarım Birim Dönüştürücü",
      intro: "Farklı uygulamalar veri boyutunu 1000 tabanında ya da 1024 tabanında gösterebilir; hız ve CSS ölçülerinde de birimler arasında çeviri gerekebilir. Birim Dönüştürücü, desteklenen kategorilerde sayısal değeri seçtiğiniz birimden diğerine çevirir. Özellikle dosya boyutlarını karşılaştırırken kullanılan tabanı bilmek yanlış beklentiyi azaltır.",
      more: "KB ile KiB aynı tanım değildir: SI gösteriminde kilo 1000, ikili gösterimde 1024 çarpanını kullanır. CSS rem ve em değerleri temel yazı boyutuna bağlıdır; araçta gösterilen varsayılan temel değer tasarımınızda kullandığınız değerden farklı olabilir. Sonucu teknik doküman veya başvuru şartlarıyla karşılaştırırken birimin tanımını ve yuvarlamayı göz önünde bulundurun.",
      steps: ["Veri, hız veya tasarım dönüşüm kategorisini seçin.", "Kaynak ve hedef birimleri ayarlayıp sayısal değeri girin.", "Sonucu okuyun; veri boyutunda 1000/1024 tabanını kontrol edin."],
      faqs: [
        ["MB ve MiB neden aynı görünmüyor?", "MB genellikle 1000 tabanını, MiB ise 1024 tabanını kullanır; değerler bu nedenle farklıdır."],
        ["rem değerleri her sitede aynı piksel mi?", "Hayır. rem, kök yazı boyutuna bağlıdır; tarayıcıda veya projede kullanılan temel boyut değişebilir."],
        ["Girdiğim değer sunucuya gider mi?", "Hayır. Dönüşüm tarayıcıda yapılır."]
      ]
    },
    "test-verisi-uretici": {
      title: "Örnek Test Verisi Üretici",
      intro: "Formları ve arayüzleri geliştirirken her denemede gerçek kişisel bilgi kullanmak doğru değildir. Test Verisi Üretici, geliştirme ve yerel testlerde kullanılabilecek örnek kayıtlar oluşturur. JSON çıktısı alan adları, liste görünümü ve basit veri akışlarını gerçek kişi verisini kopyalamadan sınamanıza yardımcı olur.",
      more: "Oluşturulan örnekler gerçek kullanıcı profili, kimlik veya iletişim kaydı değildir ve resmi başvuru ya da üretim verisi olarak kullanılmamalıdır. Test sisteminizin örnek kayıtları e-posta göndermediğinden, ödeme başlatmadığından ve dış hizmetleri tetiklemediğinden emin olun. Gerçekçi görünen sahte veriyi üretim veritabanına koymadan önce test ortamınızı ayırın.",
      steps: ["Kaç adet örnek kayıt oluşturacağınızı seçin.", "Üret düğmesine basıp JSON çıktısını gözden geçirin.", "Test ortamınız için çıktıyı kopyalayın veya dosya olarak indirin."],
      faqs: [
        ["Üretilen kayıtlar gerçek kişilere ait mi?", "Hayır. Araç örnek/sahte kayıt üretir; gerçek kişi verisi kaynağına bağlanmaz."],
        ["Bu veriyi canlı sistemde kullanabilir miyim?", "Önerilmez. Yalnızca geliştirme ve test ortamında, yan etkileri devre dışı bırakarak kullanın."],
        ["Kayıtlar sunucuya gönderiliyor mu?", "Hayır. Üretim ve çıktı tarayıcıda gerçekleşir."]
      ]
    },
    "svg-temizleyici": {
      title: "SVG Temizleyici ve Boyut Küçültücü",
      intro: "SVG, şekilleri piksel yerine XML tabanlı çizim öğeleriyle tanımladığı için farklı ölçülerde keskin kalabilen bir görsel biçimidir. Düzenleme yazılımları SVG'ye yorum, metadata ve kullanılmayan tanımlar ekleyebilir. Temizleyici bu tür gereksiz öğeleri azaltarak kaynak metnini sadeleştirmeye ve dosyayı daha kolay paylaşmaya yardımcı olur.",
      more: "SVG dosyaları betik ve dış kaynak referansı da içerebildiğinden kaynağını bilmediğiniz dosyaları açarken dikkatli olun. Temizleme sonrası önizleme, ikonların, yazıların ve renklerin doğru kaldığını kontrol etmek için önemlidir. Temizleme her dosyanın boyutunu düşürmeyebilir; biçimlendirme veya önemli tanımların korunması için orijinal kopyayı saklayın.",
      steps: ["SVG kodunu yapıştırın veya bir SVG dosyası seçin.", "Temizleme işlemini başlatıp önizleme ve boyut farkını inceleyin.", "Görünüm doğruysa sadeleştirilmiş SVG'yi kopyalayın veya indirin."],
      faqs: [
        ["SVG'yi temizlemek görünüşü değiştirir mi?", "Amaç gereksiz öğeleri kaldırmaktır; bazı dosyalarda beklenmeyen farklılık olabilir, bu yüzden önizlemeyi kontrol edin."],
        ["Her SVG dosyası güvenli midir?", "Hayır. SVG XML içinde betik veya dış kaynak içerebilir. Tanımadığınız dosyaları güvenilir kaynaktan gelmeden kullanmayın."],
        ["Kaynak dosyam sunucuya yüklenir mi?", "Hayır. Metin tarayıcıda işlenir ve dosya sunucuya gönderilmez."]
      ]
    },
    "kar-zarar-hesaplayici": {
      title: "Komisyon ve Kâr-Zarar Hesaplayıcı",
      intro: "Bir ürünü satarken yalnızca alış ve satış fiyatını karşılaştırmak gerçek kazancı göstermez. Kargo, paketleme ve platform komisyonu net tutarı değiştirebilir. Hesaplayıcı bu kalemleri birlikte ele alıp tahmini net kârı ve maliyetleri karşılayan yaklaşık satış fiyatını görmenizi sağlar.",
      more: "Sonuç, girdiğiniz değerlerin doğru olmasına ve komisyonun hangi tutar üzerinden hesaplandığı varsayımına bağlıdır. Pazar yeri kesintileri kategoriye, vergiye veya kampanyaya göre değişebilir; aracın sonucu muhasebe, vergi ya da finans danışmanlığı değildir. Gerçek satış kararı vermeden önce platform sözleşmesindeki güncel ücretleri ve vergisel yükümlülükleri ayrıca inceleyin.",
      steps: ["Ürünün alış maliyetini ve satış fiyatını girin.", "Kargo/diğer giderleri ve komisyon oranını ekleyin.", "Net sonuç ile başa baş fiyatı inceleyip platform ücretleriyle karşılaştırın."],
      faqs: [
        ["Hesaplanan kâr kesin kazanç mıdır?", "Hayır. Sonuç yalnızca girdiğiniz kalemlere dayalı tahmindir; vergi, iade ve değişken giderler eklenmemiş olabilir."],
        ["Komisyon oranı değiştiğinde ne yapmalıyım?", "İlgili satış kanalının güncel oranını kontrol edip alanı yeniden güncelleyin."],
        ["Fiyat bilgilerim kaydediliyor mu?", "Hayır. Hesaplama bu sayfada tarayıcı içinde yapılır."]
      ]
    }
  };

  const toolId = document.body.dataset.tool || location.pathname.split("/").pop().replace(".html", "");
  const guide = guides[toolId];
  if (!guide) return;

  const main = document.querySelector("main");
  if (!main) return;
  const article = document.createElement("article");
  article.className = "tool-editorial";
  article.innerHTML = `
    <h2>${guide.title} ne işe yarar?</h2>
    <p>${guide.intro}</p><p>${guide.more}</p>
    <h2>Nasıl kullanılır?</h2>
    <ol>${guide.steps.map(step => `<li>${step}</li>`).join("")}</ol>
    <h2>Gizlilik ve güvenlik</h2>
    <p>Bu araç işlemi cihazınızın tarayıcısında (client-side) gerçekleştirir. Seçtiğiniz dosya veya girdiğiniz veri işlem için ŞipşakOlsun sunucusuna yüklenmez. İşlem sırasında sayfa belleğinde kullanılan verileri indirdiğiniz çıktı dışında saklamayız; hassas belgelerde yine de kendi cihazınızın güvenliğini gözetin.</p>
    <h2>Sıkça sorulan sorular</h2>
    ${guide.faqs.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("")}
  `;
  main.appendChild(article);

  const schema = document.createElement("script");
  schema.type = "application/ld+json";
  schema.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": guide.title + " — ŞipşakOlsun",
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "Web Browser",
        "inLanguage": "tr-TR",
        "url": location.href,
        "description": guide.intro,
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "TRY" }
      },
      {
        "@type": "FAQPage",
        "mainEntity": guide.faqs.map(([name, text]) => ({
          "@type": "Question",
          "name": name,
          "acceptedAnswer": { "@type": "Answer", "text": text }
        }))
      }
    ]
  });
  document.head.appendChild(schema);
})();
