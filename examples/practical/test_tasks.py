from tasks import open_count


def test_one_open():
    assert open_count(["open"]) == 1


# Add a test for a list in which every state is "done".
