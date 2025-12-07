(() => {
  let youtubeLeftControls, youtubePlayer;
  let currentVideo = "";
  let currentVideoBookmarks = [];

  chrome.runtime.onMessage.addListener((obj, sender, response) => {
    const { type, value, videoId } = obj;

    if (type === "NEW") {
      currentVideo = videoId;
      chrome.storage.sync.get([currentVideo], (data) => {
        currentVideoBookmarks = data[currentVideo]
          ? JSON.parse(data[currentVideo])
          : [];

        newVideoLoaded();
      });
    } else if (type === "PLAY") {
      const time = parseFloat(value);
      if (youtubePlayer) youtubePlayer.currentTime = time;
    } else if (type === "DELETE") {
      chrome.storage.sync.get([currentVideo], (data) => {
        const bookmarks = data[currentVideo]
          ? JSON.parse(data[currentVideo])
          : [];

        const filtered = bookmarks.filter((b) => b.time != value);

        chrome.storage.sync.set(
          { [currentVideo]: JSON.stringify(filtered) },
          () => {
            currentVideoBookmarks = filtered;
            response(filtered);
          }
        );
      });

      return true;
    }
  });

  const newVideoLoaded = () => {
    const bookmarkBtnExists =
      document.getElementsByClassName("bookmark-btn")[0];

    youtubeLeftControls =
      document.getElementsByClassName("ytp-left-controls")[0];
    youtubePlayer = document.getElementsByClassName("video-stream")[0];

    if (!youtubeLeftControls || !youtubePlayer) {
      setTimeout(newVideoLoaded, 500);
      return;
    }

    if (!bookmarkBtnExists) {
      const bookmarkBtn = document.createElement("img");

      bookmarkBtn.src = "https://img.icons8.com/color/24/bookmark-ribbon.png";
      bookmarkBtn.className = "ytp-button bookmark-btn";
      bookmarkBtn.title = "Click to bookmark current timestamp";

      youtubeLeftControls.append(bookmarkBtn);
      bookmarkBtn.addEventListener("click", addNewBookmarkEventHandler);
    }
  };

  const addNewBookmarkEventHandler = () => {
    const currentTime = youtubePlayer.currentTime;
    const newBookmark = {
      time: currentTime,
      desc: "Bookmark at " + getTime(currentTime),
    };
    console.log(newBookmark);
    currentVideoBookmarks = [...currentVideoBookmarks, newBookmark].sort(
      (a, b) => a.time - b.time
    );

    chrome.storage.sync.set({
      [currentVideo]: JSON.stringify(currentVideoBookmarks),
    });
  };

  newVideoLoaded();
})();

const getTime = (t) => {
  var date = new Date(0);
  date.setSeconds(Math.floor(t));

  return date.toISOString().substr(11, 8);
};
